//-----------------------------------------------------------------------
// <copyright file="UserService.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Application.Services
{
    using Backend.Domain.Entities;
    using Backend.Domain.Enums;
    using Backend.Infrastructure.Persistence;

    /// <summary>
    /// Provides user lifecycle operations.
    /// </summary>
    public sealed class UserService
    {
        private readonly AppDbContext db;

        /// <summary>
        /// Initializes a new instance of the <see cref="UserService"/> class.
        /// </summary>
        /// <param name="db">The database context.</param>
        public UserService(AppDbContext db)
        {
            this.db = db;
        }

        /// <summary>
        /// Creates a new customer account.
        /// </summary>
        /// <param name="email">The user email address.</param>
        /// <param name="password">The plain-text password.</param>
        /// <returns>The newly created user record.</returns>
        public async Task<User> CreateUserAsync(string email, string password)
        {
            string hash = BCrypt.Net.BCrypt.HashPassword(password);

            User user = new User
            {
                Email = email,
                PasswordHash = hash,
                Role = UserRole.Customer,
            };

            _ = this.db.Users.Add(user);
            _ = await this.db.SaveChangesAsync().ConfigureAwait(false);

            return user;
        }
    }
}
