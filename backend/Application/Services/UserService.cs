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
    using Backend.Application.Interfaces;
    using Backend.Domain.Entities;
    using Backend.Domain.Enums;
    using Backend.Infrastructure.Persistence;
    using Microsoft.EntityFrameworkCore;

    /// <summary>
    /// Provides user lifecycle operations.
    /// </summary>
    public sealed class UserService
    {
        private const int TokenByteLength = 32;

        private static readonly TimeSpan EmailVerificationLifetime = TimeSpan.FromHours(24);

        private readonly AppDbContext db;
        private readonly IPasswordHasher passwordHasher;
        private readonly IEmailSender emailSender;

        /// <summary>
        /// Initializes a new instance of the <see cref="UserService"/> class.
        /// </summary>
        /// <param name="db">The database context.</param>
        /// <param name="passwordHasher">The password hasher.</param>
        /// <param name="emailSender">The transactional email sender.</param>
        public UserService(AppDbContext db, IPasswordHasher passwordHasher, IEmailSender emailSender)
        {
            this.db = db;
            this.passwordHasher = passwordHasher;
            this.emailSender = emailSender;
        }

        /// <summary>
        /// Creates a new customer account and dispatches an email verification token.
        /// </summary>
        /// <param name="email">The user email address.</param>
        /// <param name="password">The plain-text password.</param>
        /// <param name="cancellationToken">The cancellation token.</param>
        /// <returns>The newly created user record.</returns>
        /// <exception cref="InvalidOperationException">Thrown when the email is already registered.</exception>
        public async Task<User> CreateUserAsync(string email, string password, CancellationToken cancellationToken = default)
        {
            ArgumentException.ThrowIfNullOrWhiteSpace(email);
            ArgumentException.ThrowIfNullOrWhiteSpace(password);

            string trimmedEmail = email.Trim();
            string normalizedEmail = trimmedEmail.ToUpperInvariant();

            bool exists = await this.db.Users
                .AnyAsync(u => u.NormalizedEmail == normalizedEmail, cancellationToken)
                .ConfigureAwait(false);
            if (exists)
            {
                throw new InvalidOperationException("Email is already registered.");
            }

            string hash = this.passwordHasher.Hash(password);

            User user = new User
            {
                Email = trimmedEmail,
                NormalizedEmail = normalizedEmail,
                PasswordHash = hash,
                Role = UserRole.Client,
            };

            _ = await this.db.Users.AddAsync(user, cancellationToken).ConfigureAwait(false);
            string rawToken = await this.IssueEmailVerificationTokenAsync(user, cancellationToken).ConfigureAwait(false);

            // The account and its token commit together so a user can never exist without a way to verify.
            _ = await this.db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

            await this.emailSender.SendEmailVerificationAsync(user.Email, rawToken, cancellationToken).ConfigureAwait(false);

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

            _ = await this.db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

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

            await this.emailSender.SendEmailVerificationAsync(user.Email, rawToken, cancellationToken).ConfigureAwait(false);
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
