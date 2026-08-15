//-----------------------------------------------------------------------
// <copyright file="UserRegisterDto.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Application.DTOs;

using System.ComponentModel.DataAnnotations;

/// <summary>
/// Request payload for user registration.
/// </summary>
public sealed class UserRegisterDto
{
    /// <summary>
    /// Gets or sets the email address for the new account.
    /// </summary>
    [Required]
    [EmailAddress]
    [StringLength(256)]
    public string Email { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the plain-text password for the new account.
    /// </summary>
    [Required]
    [StringLength(100, MinimumLength = 8)]
    public string Password { get; set; } = string.Empty;
}
