//-----------------------------------------------------------------------
// <copyright file="UserService.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Application.Services
{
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
        private readonly AppDbContext db;
        private readonly IPasswordHasher passwordHasher;

        /// <summary>
        /// Initializes a new instance of the <see cref="UserService"/> class.
        /// </summary>
        /// <param name="db">The database context.</param>
        /// <param name="passwordHasher">The password hasher.</param>
        public UserService(AppDbContext db, IPasswordHasher passwordHasher)
        {
            this.db = db;
            this.passwordHasher = passwordHasher;
        }

        /// <summary>
        /// Creates a new customer account.
        /// </summary>
        /// <param name="email">The user email address.</param>
        /// <param name="password">The plain-text password.</param>
        /// <returns>The newly created user record.</returns>
        /// <exception cref="InvalidOperationException">Thrown when the email is already registered.</exception>
        public async Task<User> CreateUserAsync(string email, string password)
        {
            ArgumentException.ThrowIfNullOrWhiteSpace(email);
            ArgumentException.ThrowIfNullOrWhiteSpace(password);

            string trimmedEmail = email.Trim();
            string normalizedEmail = trimmedEmail.ToUpperInvariant();

            bool exists = await this.db.Users.AnyAsync(u => u.NormalizedEmail == normalizedEmail).ConfigureAwait(false);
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

            _ = await this.db.Users.AddAsync(user).ConfigureAwait(false);
            _ = await this.db.SaveChangesAsync().ConfigureAwait(false);

            return user;
        }
    }
}
