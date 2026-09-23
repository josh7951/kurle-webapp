//-----------------------------------------------------------------------
// <copyright file="VerifyEmailDto.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Application.DTOs;

using System.ComponentModel.DataAnnotations;

/// <summary>
/// Request payload for redeeming an email verification token.
/// </summary>
public sealed class VerifyEmailDto
{
    /// <summary>
    /// Gets or sets the raw verification token from the emailed link.
    /// </summary>
    [Required]
    [StringLength(256)]
    public string Token { get; set; } = string.Empty;
}
