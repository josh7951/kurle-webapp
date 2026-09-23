//-----------------------------------------------------------------------
// <copyright file="ResendVerificationDto.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Application.DTOs;

using System.ComponentModel.DataAnnotations;

/// <summary>
/// Request payload for requesting a fresh email verification link.
/// </summary>
public sealed class ResendVerificationDto
{
    /// <summary>
    /// Gets or sets the email address to resend verification to.
    /// </summary>
    [Required]
    [EmailAddress]
    [StringLength(256)]
    public string Email { get; set; } = string.Empty;
}
