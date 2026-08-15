//-----------------------------------------------------------------------
// <copyright file="BCryptPasswordHasher.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Infrastructure.Security
{
    using Backend.Application.Interfaces;

    /// <summary>
    /// Hashes and verifies passwords using BCrypt.
    /// </summary>
    public sealed class BCryptPasswordHasher : IPasswordHasher
    {
        /// <inheritdoc/>
        public string Hash(string password)
        {
            ArgumentException.ThrowIfNullOrWhiteSpace(password);

            return BCrypt.Net.BCrypt.HashPassword(password);
        }

        /// <inheritdoc/>
        public bool Verify(string password, string hash)
        {
            ArgumentException.ThrowIfNullOrWhiteSpace(password);
            ArgumentException.ThrowIfNullOrWhiteSpace(hash);

            return BCrypt.Net.BCrypt.Verify(password, hash);
        }
    }
}
