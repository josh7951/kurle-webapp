//-----------------------------------------------------------------------
// <copyright file="UserRegisterDto.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Application.DTOs;

/// <summary>
/// Request payload for user registration.
/// </summary>
public sealed class UserRegisterDto
{
    /// <summary>
    /// Gets or sets the email address for the new account.
    /// </summary>
    public string Email { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the plain-text password for the new account.
    /// </summary>
    public string Password { get; set; } = string.Empty;
}
