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

            // BCrypt truncates at 72 UTF-8 bytes; the enhanced API SHA-384-prehashes the password so every
            // length/encoding the registration DTO accepts is hashed safely, not just the first 72 bytes of it.
            return BCrypt.Net.BCrypt.EnhancedHashPassword(password);
        }

        /// <inheritdoc/>
        public bool Verify(string password, string hash)
        {
            ArgumentException.ThrowIfNullOrWhiteSpace(password);
            ArgumentException.ThrowIfNullOrWhiteSpace(hash);

            return BCrypt.Net.BCrypt.EnhancedVerify(password, hash);
        }
    }
}
