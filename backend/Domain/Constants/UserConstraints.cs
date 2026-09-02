//-----------------------------------------------------------------------
// <copyright file="UserConstraints.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Domain.Constants
{
    /// <summary>
    /// Field limits for user accounts, shared by request validation and the database schema so the two cannot drift.
    /// </summary>
    public static class UserConstraints
    {
        /// <summary>
        /// Maximum length of a first or last name. Deliberately generous: tight caps on human names exclude real people.
        /// </summary>
        public const int NameMaxLength = 100;

        /// <summary>
        /// Maximum length of an email address, matching the RFC 5321 limit on a forward path.
        /// </summary>
        public const int EmailMaxLength = 254;

        /// <summary>
        /// Minimum length of a plain-text password accepted at registration.
        /// </summary>
        public const int PasswordMinLength = 8;

        /// <summary>
        /// Maximum length of a plain-text password accepted at registration.
        /// </summary>
        public const int PasswordMaxLength = 100;

        /// <summary>
        /// Minimum age, in years, required to hold an account.
        /// </summary>
        public const int MinimumAgeYears = 18;

        /// <summary>
        /// Maximum plausible age, in years, for a birth date. Mirrors <c>MAX_SIGNUP_AGE_YEARS</c> in the frontend signup validation.
        /// </summary>
        public const int MaximumAgeYears = 120;

        /// <summary>
        /// Requires one lowercase letter, one uppercase letter, one digit, and one special character.
        /// Mirrors <c>getPasswordRequirements</c> in the frontend signup validation.
        /// </summary>
        public const string PasswordPattern = @"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$";
    }
}
