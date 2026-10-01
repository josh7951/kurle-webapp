//-----------------------------------------------------------------------
// <copyright file="AuthService.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Application.Services
{
    using System.Security.Cryptography;
    using Backend.Application.Interfaces;
    using Backend.Domain.Entities;
    using Backend.Infrastructure.Persistence;
    using Microsoft.EntityFrameworkCore;

    /// <summary>
    /// Verifies sign-in credentials against stored accounts.
    /// </summary>
    public sealed class AuthService
    {
        // Verified against when no account matches, so the unknown-email path spends the same BCrypt work as a
        // wrong password. Without it, response timing alone reveals which addresses have accounts.
        private static string? timingEqualizerHash;

        private readonly AppDbContext db;
        private readonly IPasswordHasher passwordHasher;

        /// <summary>
        /// Initializes a new instance of the <see cref="AuthService"/> class.
        /// </summary>
        /// <param name="db">The database context.</param>
        /// <param name="passwordHasher">The password hasher.</param>
        public AuthService(AppDbContext db, IPasswordHasher passwordHasher)
        {
            this.db = db;
            this.passwordHasher = passwordHasher;
        }

        /// <summary>
        /// Resolves the account matching the supplied credentials.
        /// </summary>
        /// <param name="email">The email address identifying the account.</param>
        /// <param name="password">The plain-text password to verify.</param>
        /// <param name="cancellationToken">The cancellation token.</param>
        /// <returns>
        /// The authenticated user, or <see langword="null"/> when no active account matches. Unknown address,
        /// wrong password, and suspended account are deliberately indistinguishable to the caller.
        /// </returns>
        public async Task<User?> AuthenticateAsync(string email, string password, CancellationToken cancellationToken = default)
        {
            ArgumentNullException.ThrowIfNull(email);
            ArgumentNullException.ThrowIfNull(password);

            string normalizedEmail = email.Trim().ToUpperInvariant();

            User? user = await this.db.Users
                .FirstOrDefaultAsync(u => u.NormalizedEmail == normalizedEmail, cancellationToken)
                .ConfigureAwait(false);

            if (user is null)
            {
                _ = this.passwordHasher.Verify(password, this.TimingEqualizerHash());
                return null;
            }

            // Suspended accounts fail here rather than after the password check so a disabled account cannot be
            // used as an oracle for whether a guessed password was correct.
            if (!user.IsActive)
            {
                _ = this.passwordHasher.Verify(password, this.TimingEqualizerHash());
                return null;
            }

            // An unverified email intentionally still signs in; verification gates privileged actions instead.
            return this.passwordHasher.Verify(password, user.PasswordHash) ? user : null;
        }

        /// <summary>
        /// Reloads the account behind an existing session.
        /// </summary>
        /// <param name="userId">The identifier carried by the session.</param>
        /// <param name="cancellationToken">The cancellation token.</param>
        /// <returns>The user, or <see langword="null"/> when the account no longer exists or has been suspended.</returns>
        /// <remarks>
        /// Reading from the database rather than trusting the session's claims keeps verification status and
        /// suspensions current: a cookie issued before either changed would otherwise stay stale until sign-out.
        /// </remarks>
        public async Task<User?> FindActiveUserAsync(Guid userId, CancellationToken cancellationToken = default)
        {
            return await this.db.Users
                .FirstOrDefaultAsync(u => u.Id == userId && u.IsActive, cancellationToken)
                .ConfigureAwait(false);
        }

        // Hashing is expensive, so the throwaway hash is computed once per process. A race here is harmless:
        // both threads produce an equally valid hash that no real password can match.
        private string TimingEqualizerHash()
        {
            return timingEqualizerHash ??= this.passwordHasher.Hash(
                Convert.ToBase64String(RandomNumberGenerator.GetBytes(32)));
        }
    }
}
