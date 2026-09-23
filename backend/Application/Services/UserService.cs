//-----------------------------------------------------------------------
// <copyright file="UserService.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Application.Services
{
    using System.Buffers.Text;
    using System.Security.Cryptography;
    using System.Text;
    using Backend.Application.DTOs;
    using Backend.Application.Exceptions;
    using Backend.Application.Interfaces;
    using Backend.Domain.Constants;
    using Backend.Domain.Entities;
    using Backend.Domain.Enums;
    using Backend.Infrastructure.Persistence;
    using Microsoft.EntityFrameworkCore;
    using Microsoft.Extensions.Logging;
    using Npgsql;

    /// <summary>
    /// Provides user lifecycle operations.
    /// </summary>
    public sealed partial class UserService
    {
        private const int TokenByteLength = 32;

        private static readonly TimeSpan EmailVerificationLifetime = TimeSpan.FromHours(24);

        // Per-user, persisted in the token history so it holds even if the caller rotates IPs to dodge
        // the per-IP rate limiter; otherwise every accepted resend invalidates the victim's live link.
        private static readonly TimeSpan EmailVerificationResendCooldown = TimeSpan.FromSeconds(60);

        private readonly AppDbContext db;
        private readonly IPasswordHasher passwordHasher;
        private readonly IEmailSender emailSender;
        private readonly ILogger<UserService> logger;

        /// <summary>
        /// Initializes a new instance of the <see cref="UserService"/> class.
        /// </summary>
        /// <param name="db">The database context.</param>
        /// <param name="passwordHasher">The password hasher.</param>
        /// <param name="emailSender">The transactional email sender.</param>
        /// <param name="logger">The logger used to record deferred email delivery failures.</param>
        public UserService(AppDbContext db, IPasswordHasher passwordHasher, IEmailSender emailSender, ILogger<UserService> logger)
        {
            this.db = db;
            this.passwordHasher = passwordHasher;
            this.emailSender = emailSender;
            this.logger = logger;
        }

        /// <summary>
        /// Creates a new client account together with its profile, and dispatches an email verification token.
        /// </summary>
        /// <param name="dto">The validated registration payload.</param>
        /// <param name="cancellationToken">The cancellation token.</param>
        /// <returns>The newly created user record.</returns>
        /// <exception cref="InvalidOperationException">Thrown when the applicant is under age.</exception>
        /// <exception cref="DuplicateEmailException">Thrown when the email is already registered.</exception>
        public async Task<User> CreateClientAsync(ClientRegisterDto dto, CancellationToken cancellationToken = default)
        {
            ArgumentNullException.ThrowIfNull(dto);

            DateOnly dateOfBirth = dto.DateOfBirth!.Value;
            DateOnly latestAllowedBirthDate = DateOnly.FromDateTime(DateTime.UtcNow).AddYears(-UserConstraints.MinimumAgeYears);
            DateOnly earliestAllowedBirthDate = DateOnly.FromDateTime(DateTime.UtcNow).AddYears(-UserConstraints.MaximumAgeYears);

            // Re-checked here because the browser rule is bypassable and DataAnnotations cannot express it.
            if (dateOfBirth > latestAllowedBirthDate)
            {
                throw new InvalidOperationException($"You must be at least {UserConstraints.MinimumAgeYears} years old to register.");
            }

            if (dateOfBirth < earliestAllowedBirthDate)
            {
                throw new InvalidOperationException($"Date of birth must be within the last {UserConstraints.MaximumAgeYears} years.");
            }

            string trimmedEmail = dto.Email.Trim();
            string normalizedEmail = trimmedEmail.ToUpperInvariant();

            bool exists = await this.db.Users
                .AnyAsync(u => u.NormalizedEmail == normalizedEmail, cancellationToken)
                .ConfigureAwait(false);
            if (exists)
            {
                throw new DuplicateEmailException("Email is already registered.");
            }

            string fullName = dto.FullName.Trim();
            string displayName = dto.DisplayName.Trim();

            // Re-checked here because [Required] does not reject whitespace-only input, and the
            // browser-side check that does is bypassable by any caller that skips the form.
            if (fullName.Length == 0)
            {
                throw new InvalidOperationException("Full name is required.");
            }

            if (displayName.Length == 0)
            {
                throw new InvalidOperationException("Display name is required.");
            }

            User user = new User
            {
                Email = trimmedEmail,
                NormalizedEmail = normalizedEmail,
                PasswordHash = this.passwordHasher.Hash(dto.Password),
                FullName = fullName,
                DateOfBirth = dateOfBirth,
                TermsAcceptedAt = DateTime.UtcNow,
                Role = UserRole.Client,
            };

            // User.Id is assigned in-memory by the entity initializer, so the FK is known before saving.
            ClientProfile profile = new ClientProfile
            {
                UserId = user.Id,
                DisplayName = displayName,
                PhoneNumber = dto.PhoneNumber.Trim(),
                ZipCode = dto.ZipCode.Trim(),
            };

            _ = await this.db.Users.AddAsync(user, cancellationToken).ConfigureAwait(false);
            _ = await this.db.ClientProfiles.AddAsync(profile, cancellationToken).ConfigureAwait(false);
            string rawToken = await this.IssueEmailVerificationTokenAsync(user, cancellationToken).ConfigureAwait(false);

            try
            {
                // Account, profile, and token commit together so a client can never exist half-registered.
                _ = await this.db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            }
            catch (DbUpdateException ex) when (IsNormalizedEmailConflict(ex))
            {
                // Guards against the race window between the existence check above and this insert.
                throw new DuplicateEmailException("Email is already registered.");
            }

            // The account already exists at this point, so a delivery failure must not fail the request:
            // that would return 500 for a successful registration and make a retry report a duplicate email.
            // The user can always recover via the resend-verification endpoint.
            await this.TrySendVerificationEmailAsync(user.Email, rawToken, cancellationToken).ConfigureAwait(false);

            return user;
        }

        /// <summary>
        /// Redeems an email verification token and marks the owning account as verified.
        /// </summary>
        /// <param name="rawToken">The raw token supplied by the caller.</param>
        /// <param name="cancellationToken">The cancellation token.</param>
        /// <returns><see langword="true"/> when the token was valid and consumed; otherwise <see langword="false"/>.</returns>
        public async Task<bool> VerifyEmailAsync(string rawToken, CancellationToken cancellationToken = default)
        {
            ArgumentException.ThrowIfNullOrWhiteSpace(rawToken);

            string tokenHash = HashToken(rawToken);
            DateTime now = DateTime.UtcNow;

            UserSecurityToken? token = await this.db.UserSecurityTokens
                .Include(t => t.User)
                .FirstOrDefaultAsync(
                    t => t.TokenHash == tokenHash && t.Purpose == SecurityTokenPurpose.EmailVerification,
                    cancellationToken)
                .ConfigureAwait(false);

            if (token is null || token.User is null || token.ConsumedAt is not null || token.ExpiresAt <= now)
            {
                return false;
            }

            token.ConsumedAt = now;
            token.User.EmailVerifiedAt ??= now;
            token.User.UpdatedAt = now;

            try
            {
                // ConsumedAt is a concurrency token, and both entities save in one SaveChanges call, so token
                // consumption and EmailVerifiedAt commit atomically: a concurrent redemption that already
                // changed ConsumedAt since our read makes this save fail as a whole, which we treat as invalid.
                _ = await this.db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            }
            catch (DbUpdateConcurrencyException)
            {
                return false;
            }

            return true;
        }

        /// <summary>
        /// Invalidates any outstanding verification tokens for the address and issues a fresh one.
        /// Completes silently when the address is unknown, inactive, or already verified so callers cannot enumerate accounts.
        /// </summary>
        /// <param name="email">The email address to resend verification for.</param>
        /// <param name="cancellationToken">The cancellation token.</param>
        /// <returns>A task representing the asynchronous operation.</returns>
        public async Task ResendEmailVerificationAsync(string email, CancellationToken cancellationToken = default)
        {
            ArgumentException.ThrowIfNullOrWhiteSpace(email);

            string normalizedEmail = email.Trim().ToUpperInvariant();

            User? user = await this.db.Users
                .FirstOrDefaultAsync(u => u.NormalizedEmail == normalizedEmail, cancellationToken)
                .ConfigureAwait(false);

            if (user is null || !user.IsActive || user.EmailVerifiedAt is not null)
            {
                return;
            }

            DateTime now = DateTime.UtcNow;

            DateTime? lastIssuedAt = await this.db.UserSecurityTokens
                .Where(t => t.UserId == user.Id && t.Purpose == SecurityTokenPurpose.EmailVerification)
                .OrderByDescending(t => t.CreatedAt)
                .Select(t => (DateTime?)t.CreatedAt)
                .FirstOrDefaultAsync(cancellationToken)
                .ConfigureAwait(false);

            if (lastIssuedAt is not null && now - lastIssuedAt.Value < EmailVerificationResendCooldown)
            {
                // Silently no-ops, same as the unknown/verified cases above, so the response never reveals
                // whether a resend was actually throttled versus simply accepted.
                return;
            }

            List<UserSecurityToken> outstanding = await this.db.UserSecurityTokens
                .Where(t => t.UserId == user.Id
                    && t.Purpose == SecurityTokenPurpose.EmailVerification
                    && t.ConsumedAt == null)
                .ToListAsync(cancellationToken)
                .ConfigureAwait(false);

            foreach (UserSecurityToken outstandingToken in outstanding)
            {
                outstandingToken.ConsumedAt = now;
            }

            string rawToken = await this.IssueEmailVerificationTokenAsync(user, cancellationToken).ConfigureAwait(false);

            _ = await this.db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

            // Same reasoning as CreateClientAsync: the new token is already committed, so a delivery
            // failure here must not surface as a request failure.
            await this.TrySendVerificationEmailAsync(user.Email, rawToken, cancellationToken).ConfigureAwait(false);
        }

        /// <summary>
        /// Determines whether a write failure was specifically the normalized-email unique constraint,
        /// as opposed to an unrelated profile/foreign-key failure that should surface as a 500 instead.
        /// </summary>
        /// <param name="exception">The database update failure to inspect.</param>
        /// <returns><see langword="true"/> when the failure is the email uniqueness conflict.</returns>
        private static bool IsNormalizedEmailConflict(DbUpdateException exception)
        {
            return exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation, ConstraintName: "IX_Users_NormalizedEmail" };
        }

        /// <summary>
        /// Hashes a raw token for storage and lookup.
        /// </summary>
        /// <param name="rawToken">The raw token.</param>
        /// <returns>The uppercase hexadecimal SHA-256 hash of the token.</returns>
        /// <remarks>
        /// SHA-256 rather than a password hash: the token carries 256 bits of CSPRNG entropy so there is nothing
        /// to brute-force, and lookup requires a deterministic value.
        /// </remarks>
        private static string HashToken(string rawToken)
        {
            byte[] hash = SHA256.HashData(Encoding.UTF8.GetBytes(rawToken));
            return Convert.ToHexString(hash);
        }

        [LoggerMessage(
            EventId = 1001,
            Level = LogLevel.Error,
            Message = "Failed to send email verification message to {Email}; the account/token were already committed.")]
        private static partial void LogVerificationEmailDeliveryFailed(ILogger logger, string email, Exception ex);

        /// <summary>
        /// Sends the verification email for an already-committed token, swallowing delivery failures.
        /// </summary>
        /// <param name="email">The destination email address.</param>
        /// <param name="rawToken">The raw verification token.</param>
        /// <param name="cancellationToken">The cancellation token.</param>
        /// <returns>A task representing the asynchronous send operation.</returns>
#pragma warning disable CA1031 // Delivery failures must not fail a request for an already-committed account/token.
        private async Task TrySendVerificationEmailAsync(string email, string rawToken, CancellationToken cancellationToken)
        {
            try
            {
                await this.emailSender.SendEmailVerificationAsync(email, rawToken, cancellationToken).ConfigureAwait(false);
            }
            catch (Exception ex)
            {
                LogVerificationEmailDeliveryFailed(this.logger, email, ex);
            }
        }
#pragma warning restore CA1031

        /// <summary>
        /// Creates and tracks a new email verification token for the given user.
        /// </summary>
        /// <param name="user">The user to issue the token for.</param>
        /// <param name="cancellationToken">The cancellation token.</param>
        /// <returns>The raw token, which is handed back once and never persisted.</returns>
        private async Task<string> IssueEmailVerificationTokenAsync(User user, CancellationToken cancellationToken)
        {
            string rawToken = Base64Url.EncodeToString(RandomNumberGenerator.GetBytes(TokenByteLength));

            UserSecurityToken token = new UserSecurityToken
            {
                UserId = user.Id,
                Purpose = SecurityTokenPurpose.EmailVerification,
                TokenHash = HashToken(rawToken),
                ExpiresAt = DateTime.UtcNow.Add(EmailVerificationLifetime),
            };

            _ = await this.db.UserSecurityTokens.AddAsync(token, cancellationToken).ConfigureAwait(false);

            return rawToken;
        }
    }
}
