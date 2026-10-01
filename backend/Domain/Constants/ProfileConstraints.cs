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
        /// Maximum length of a profile display name, user-supplied at signup.
        /// </summary>
        public const int DisplayNameMaxLength = UserConstraints.NameMaxLength;

        /// <summary>
        /// Maximum length of a stylist's trading name. Longer than a personal display name because
        /// registered business names routinely include suffixes such as "LLC".
        /// </summary>
        public const int BusinessNameMaxLength = 128;

        /// <summary>
        /// Maximum stored length of a phone number.
        /// </summary>
        public const int PhoneNumberMaxLength = 32;

        /// <summary>
        /// Maximum stored length of a street address.
        /// </summary>
        public const int AddressMaxLength = 128;

        /// <summary>
        /// Maximum stored length of a city name.
        /// </summary>
        public const int CityMaxLength = 64;

        /// <summary>
        /// Stored length of a two-letter USPS state code.
        /// </summary>
        public const int StateCodeLength = 2;

        /// <summary>
        /// Maximum stored length of a postal code.
        /// </summary>
        public const int ZipCodeMaxLength = 16;

        /// <summary>
        /// Digits only, 10 to 15 of them. Mirrors <c>validatePhoneNumber</c> in the frontend signup validation.
        /// </summary>
        public const string PhoneNumberPattern = @"^\d{10,15}$";

        /// <summary>
        /// Two-letter uppercase USPS state code. Mirrors <c>validateStateCode</c> in the frontend signup validation.
        /// </summary>
        public const string StateCodePattern = "^(AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|"
                                               + "ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|"
                                               + "PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|AS|GU|MP|PR|VI)$";

        /// <summary>
        /// Five digit ZIP or ZIP+4. Mirrors <c>validateZipCode</c> in the frontend signup validation.
        /// </summary>
        public const string ZipCodePattern = @"^\d{5}(-\d{4})?$";
    }
}
