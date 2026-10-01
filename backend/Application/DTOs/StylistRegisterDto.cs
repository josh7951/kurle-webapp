//-----------------------------------------------------------------------
// <copyright file="StylistRegisterDto.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Application.DTOs;

using System.ComponentModel.DataAnnotations;
using Backend.Domain.Constants;

/// <summary>
/// Request payload for stylist registration. Adds the fields that map to the <c>StylistProfile</c> entity.
/// </summary>
public sealed class StylistRegisterDto : AccountRegisterDto
{
    /// <summary>
    /// Gets or sets the business name shown to stylists and other users.
    /// </summary>
    /// <remarks>
    /// Capped to the display-name limit rather than <see cref="ProfileConstraints.BusinessNameMaxLength"/>
    /// because registration copies this into <c>StylistProfile.DisplayName</c>, whose column is narrower.
    /// </remarks>
    [Required]
    [StringLength(ProfileConstraints.DisplayNameMaxLength)]
    public string BusinessName { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the stylist's business phone number, digits only.
    /// </summary>
    [Required]
    [StringLength(ProfileConstraints.PhoneNumberMaxLength)]
    [RegularExpression(
        ProfileConstraints.PhoneNumberPattern,
        ErrorMessage = "Phone number must be 10 to 15 digits.")]
    public string BusinessPhoneNumber { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the street address of the stylist's business location.
    /// </summary>
    [Required]
    [StringLength(ProfileConstraints.AddressMaxLength)]
    public string BusinessAddress { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the city of the stylist's business location.
    /// </summary>
    [Required]
    [StringLength(ProfileConstraints.CityMaxLength)]
    public string BusinessCity { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the two-letter USPS state code of the stylist's business location.
    /// </summary>
    [Required]
    [StringLength(ProfileConstraints.StateCodeLength, MinimumLength = ProfileConstraints.StateCodeLength)]
    [RegularExpression(
        ProfileConstraints.StateCodePattern,
        ErrorMessage = "State must be a valid uppercase two-letter USPS code for a US state, the District of Columbia, or a US territory.")]
    public string BusinessState { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the postal code of the stylist's business location.
    /// </summary>
    [Required]
    [StringLength(ProfileConstraints.ZipCodeMaxLength)]
    [RegularExpression(
        ProfileConstraints.ZipCodePattern,
        ErrorMessage = "ZIP code must be 5 digits, optionally followed by a 4 digit extension.")]
    public string BusinessZipCode { get; set; } = string.Empty;
}
