//-----------------------------------------------------------------------
// <copyright file="IPasswordHasher.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Application.Interfaces
{
    /// <summary>
    /// Hashes and verifies user passwords.
    /// </summary>
    public interface IPasswordHasher
    {
        /// <summary>
        /// Hashes a plain-text password.
        /// </summary>
        /// <param name="password">The plain-text password.</param>
        /// <returns>The resulting password hash.</returns>
        string Hash(string password);

        /// <summary>
        /// Verifies a plain-text password against a previously hashed password.
        /// </summary>
        /// <param name="password">The plain-text password to verify.</param>
        /// <param name="hash">The stored password hash.</param>
        /// <returns><see langword="true"/> if the password matches the hash; otherwise, <see langword="false"/>.</returns>
        bool Verify(string password, string hash);
    }
}
