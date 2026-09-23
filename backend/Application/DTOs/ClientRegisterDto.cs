//-----------------------------------------------------------------------
// <copyright file="ClientRegisterDto.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Application.DTOs;

using System.ComponentModel.DataAnnotations;
using Backend.Domain.Constants;

/// <summary>
/// Request payload for client registration. Adds the fields that map to the <c>ClientProfile</c> entity.
/// </summary>
public sealed class ClientRegisterDto : AccountRegisterDto
{
    /// <summary>
    /// Gets or sets the display name shown to stylists and other users.
    /// </summary>
    [Required]
    [StringLength(ProfileConstraints.DisplayNameMaxLength)]
    public string DisplayName { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the client's phone number, digits only.
    /// </summary>
    [Required]
    [StringLength(ProfileConstraints.PhoneNumberMaxLength)]
    [RegularExpression(
        ProfileConstraints.PhoneNumberPattern,
        ErrorMessage = "Phone number must be 10 to 15 digits.")]
    public string PhoneNumber { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the postal code the client searches for stylists from.
    /// </summary>
    [Required]
    [StringLength(ProfileConstraints.ZipCodeMaxLength)]
    [RegularExpression(
        ProfileConstraints.ZipCodePattern,
        ErrorMessage = "ZIP code must be 5 digits, optionally followed by a 4 digit extension.")]
    public string ZipCode { get; set; } = string.Empty;
}
