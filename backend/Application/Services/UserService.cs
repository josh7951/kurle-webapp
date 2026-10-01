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

            User user = await this.BuildAccountAsync(dto, UserRole.Client, cancellationToken).ConfigureAwait(false);

            // User.Id is assigned in-memory by the entity initializer, so the FK is known before saving.
            ClientProfile profile = new ClientProfile
            {
                UserId = user.Id,
                DisplayName = RequireNonBlank(dto.DisplayName, "Display name"),
                PhoneNumber = dto.PhoneNumber.Trim(),
                ZipCode = dto.ZipCode.Trim(),
            };

            _ = await this.db.ClientProfiles.AddAsync(profile, cancellationToken).ConfigureAwait(false);

            await this.CompleteRegistrationAsync(user, cancellationToken).ConfigureAwait(false);

            return user;
        }

        /// <summary>
        /// Creates a new stylist account together with its profile, and dispatches an email verification token.
        /// </summary>
        /// <param name="dto">The validated registration payload.</param>
        /// <param name="cancellationToken">The cancellation token.</param>
        /// <returns>The newly created user record.</returns>
        /// <exception cref="InvalidOperationException">Thrown when the applicant is under age.</exception>
        /// <exception cref="DuplicateEmailException">Thrown when the email is already registered.</exception>
        public async Task<User> CreateStylistAsync(StylistRegisterDto dto, CancellationToken cancellationToken = default)
        {
            ArgumentNullException.ThrowIfNull(dto);

            User user = await this.BuildAccountAsync(dto, UserRole.Stylist, cancellationToken).ConfigureAwait(false);

            string businessName = RequireNonBlank(dto.BusinessName, "Business name");

            StylistProfile profile = new StylistProfile
            {
                UserId = user.Id,

                // Signup collects no separate display name: clients discover a stylist by their business name.
                DisplayName = businessName,
                BusinessName = businessName,
                PhoneNumber = dto.BusinessPhoneNumber.Trim(),
                StreetAddress = RequireNonBlank(dto.BusinessAddress, "Business address"),
                City = RequireNonBlank(dto.BusinessCity, "Business city"),
                State = dto.BusinessState.Trim().ToUpperInvariant(),
                ZipCode = dto.BusinessZipCode.Trim(),
            };

            _ = await this.db.StylistProfiles.AddAsync(profile, cancellationToken).ConfigureAwait(false);

            await this.CompleteRegistrationAsync(user, cancellationToken).ConfigureAwait(false);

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
        /// Trims a user-supplied value and rejects it when nothing is left.
        /// </summary>
        /// <param name="value">The raw value from the request.</param>
        /// <param name="fieldLabel">The user-facing field name used in the error message.</param>
        /// <returns>The trimmed value.</returns>
        /// <remarks>
        /// Re-checked here because <c>[Required]</c> does not reject whitespace-only input,
        /// and the browser-side check that does is bypassable by any caller that skips the form.
        /// </remarks>
        /// <exception cref="InvalidOperationException">Thrown when the value is blank.</exception>
        private static string RequireNonBlank(string value, string fieldLabel)
        {
            string trimmed = value.Trim();

            return trimmed.Length == 0
                ? throw new InvalidOperationException($"{fieldLabel} is required.")
                : trimmed;
        }

        /// <summary>
        /// Rejects a date of birth that falls outside the registerable age range.
        /// </summary>
        /// <param name="dateOfBirth">The applicant's date of birth.</param>
        /// <remarks>
        /// Re-checked here because the browser rule is bypassable and DataAnnotations cannot express it.
        /// </remarks>
        /// <exception cref="InvalidOperationException">Thrown when the applicant is under or over age.</exception>
        private static void ValidateAge(DateOnly dateOfBirth)
        {
            DateOnly today = DateOnly.FromDateTime(DateTime.UtcNow);

            if (dateOfBirth > today.AddYears(-UserConstraints.MinimumAgeYears))
            {
                throw new InvalidOperationException($"You must be at least {UserConstraints.MinimumAgeYears} years old to register.");
            }

            if (dateOfBirth < today.AddYears(-UserConstraints.MaximumAgeYears))
            {
                throw new InvalidOperationException($"Date of birth must be within the last {UserConstraints.MaximumAgeYears} years.");
            }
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

        /// <summary>
        /// Validates the account-level fields shared by every role and tracks the resulting user.
        /// </summary>
        /// <param name="dto">The validated registration payload.</param>
        /// <param name="role">The role to create the account under.</param>
        /// <param name="cancellationToken">The cancellation token.</param>
        /// <returns>The tracked, not-yet-saved user.</returns>
        /// <exception cref="InvalidOperationException">Thrown when the applicant is under age or a required field is blank.</exception>
        /// <exception cref="DuplicateEmailException">Thrown when the email is already registered.</exception>
        private async Task<User> BuildAccountAsync(AccountRegisterDto dto, UserRole role, CancellationToken cancellationToken)
        {
            DateOnly dateOfBirth = dto.DateOfBirth!.Value;
            ValidateAge(dateOfBirth);

            string trimmedEmail = dto.Email.Trim();
            string normalizedEmail = trimmedEmail.ToUpperInvariant();

            bool exists = await this.db.Users
                .AnyAsync(u => u.NormalizedEmail == normalizedEmail, cancellationToken)
                .ConfigureAwait(false);
            if (exists)
            {
                throw new DuplicateEmailException("Email is already registered.");
            }

            User user = new User
            {
                Email = trimmedEmail,
                NormalizedEmail = normalizedEmail,
                PasswordHash = this.passwordHasher.Hash(dto.Password),
                FullName = RequireNonBlank(dto.FullName, "Full name"),
                DateOfBirth = dateOfBirth,
                TermsAcceptedAt = DateTime.UtcNow,
                Role = role,
            };

            _ = await this.db.Users.AddAsync(user, cancellationToken).ConfigureAwait(false);

            return user;
        }

        /// <summary>
        /// Issues the verification token, commits the pending account and profile, and dispatches the email.
        /// </summary>
        /// <param name="user">The tracked user awaiting its first save.</param>
        /// <param name="cancellationToken">The cancellation token.</param>
        /// <returns>A task representing the asynchronous operation.</returns>
        /// <exception cref="DuplicateEmailException">Thrown when a concurrent registration won the email race.</exception>
        private async Task CompleteRegistrationAsync(User user, CancellationToken cancellationToken)
        {
            string rawToken = await this.IssueEmailVerificationTokenAsync(user, cancellationToken).ConfigureAwait(false);

            try
            {
                // Account, profile, and token commit together so a user can never exist half-registered.
                _ = await this.db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            }
            catch (DbUpdateException ex) when (IsNormalizedEmailConflict(ex))
            {
                // Guards against the race window between the existence check in BuildAccountAsync and this insert.
                throw new DuplicateEmailException("Email is already registered.");
            }

            // The account already exists at this point, so a delivery failure must not fail the request:
            // that would return 500 for a successful registration and make a retry report a duplicate email.
            // The user can always recover via the resend-verification endpoint.
            await this.TrySendVerificationEmailAsync(user.Email, rawToken, cancellationToken).ConfigureAwait(false);
        }
    }
}
