//-----------------------------------------------------------------------
// <copyright file="LoginDto.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Application.DTOs;

using System.ComponentModel.DataAnnotations;
using Backend.Domain.Constants;

/// <summary>
/// Request payload for signing in to an existing account.
/// </summary>
public sealed class LoginDto
{
    /// <summary>
    /// Gets or sets the email address identifying the account.
    /// </summary>
    [Required]
    [EmailAddress]
    [StringLength(UserConstraints.EmailMaxLength)]
    public string Email { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the plain-text password to verify.
    /// </summary>
    /// <remarks>
    /// Deliberately carries no complexity or length rules: those belong to registration only. Enforcing them
    /// here would lock out accounts created under an older policy and would disclose the policy to attackers.
    /// </remarks>
    [Required]
    [StringLength(UserConstraints.PasswordMaxLength)]
    public string Password { get; set; } = string.Empty;
}
