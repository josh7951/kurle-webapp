//-----------------------------------------------------------------------
// <copyright file="ProfileConstraints.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Domain.Constants
{
    /// <summary>
    /// Field limits and formats common to both client and stylist profiles, shared by request validation
    /// and the database schema so the two cannot drift.
    /// </summary>
    public static class ProfileConstraints
    {
        /// <summary>
        /// Maximum length of a profile display name. Tied to the name limit (plus 3 characters) because a
        /// display name defaults to "{FirstName} {LastInitial}.", so any valid first name must fit with room
        /// for that " X." suffix.
        /// </summary>
        public const int DisplayNameMaxLength = UserConstraints.NameMaxLength + 3;

        /// <summary>
        /// Maximum stored length of a phone number.
        /// </summary>
        public const int PhoneNumberMaxLength = 32;

        /// <summary>
        /// Maximum stored length of a postal code.
        /// </summary>
        public const int ZipCodeMaxLength = 16;

        /// <summary>
        /// Digits only, 10 to 15 of them. Mirrors <c>validatePhoneNumber</c> in the frontend signup validation.
        /// </summary>
        public const string PhoneNumberPattern = @"^\d{10,15}$";

        /// <summary>
        /// Five digit ZIP or ZIP+4. Mirrors <c>validateZipCode</c> in the frontend signup validation.
        /// </summary>
        public const string ZipCodePattern = @"^\d{5}(-\d{4})?$";
    }
}
