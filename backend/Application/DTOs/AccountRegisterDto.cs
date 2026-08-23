//-----------------------------------------------------------------------
// <copyright file="AccountRegisterDto.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Application.DTOs;

using System.ComponentModel.DataAnnotations;
using Backend.Domain.Constants;

/// <summary>
/// Account-level fields shared by every registration flow. Mirrors the <c>User</c> entity;
/// role-specific profile fields belong on the derived types.
/// </summary>
public abstract class AccountRegisterDto
{
    /// <summary>
    /// Gets or sets the email address for the new account.
    /// </summary>
    [Required]
    [EmailAddress]
    [StringLength(UserConstraints.EmailMaxLength)]
    public string Email { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the plain-text password for the new account.
    /// </summary>
    [Required]
    [StringLength(UserConstraints.PasswordMaxLength, MinimumLength = UserConstraints.PasswordMinLength)]
    [RegularExpression(
        UserConstraints.PasswordPattern,
        ErrorMessage = "Password must include an uppercase letter, a lowercase letter, a number, and a special character.")]
    public string Password { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the first name of the user.
    /// </summary>
    [Required]
    [StringLength(UserConstraints.NameMaxLength)]
    public string FirstName { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the last name of the user.
    /// </summary>
    [Required]
    [StringLength(UserConstraints.NameMaxLength)]
    public string LastName { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the date of birth of the user.
    /// </summary>
    [Required]
    public DateOnly? DateOfBirth { get; set; }

    /// <summary>
    /// Gets or sets a value indicating whether the user has accepted the terms of service.
    /// </summary>
    /// <remarks>
    /// No initializer: an omitted field must stay null so <see cref="RequiredAttribute"/> can reject it,
    /// and <see cref="RangeAttribute"/> is what rejects an explicit false.
    /// </remarks>
    [Required]
    [Range(typeof(bool), "true", "true", ErrorMessage = "You must accept the terms of service to register.")]
    public bool? AcceptedTerms { get; set; }
}
