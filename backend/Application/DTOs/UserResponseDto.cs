//-----------------------------------------------------------------------
// <copyright file="UserResponseDto.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Application.DTOs;

using Backend.Domain.Entities;
using Backend.Domain.Enums;

/// <summary>
/// Represents the public-facing shape of a <see cref="User"/>, excluding sensitive fields such as the password hash.
/// </summary>
public sealed class UserResponseDto
{
    /// <summary>
    /// Gets or sets the unique identifier for the user.
    /// </summary>
    public Guid Id { get; set; }

    /// <summary>
    /// Gets or sets the email address of the user.
    /// </summary>
    public string Email { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the first name of the user.
    /// </summary>
    public string FirstName { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the last name of the user.
    /// </summary>
    public string LastName { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the role of the user in the application.
    /// </summary>
    public UserRole Role { get; set; }

    /// <summary>
    /// Gets or sets a value indicating whether the user has confirmed ownership of their email address.
    /// </summary>
    public bool IsEmailVerified { get; set; }

    /// <summary>
    /// Gets or sets the date and time when the user was created.
    /// </summary>
    public DateTime CreatedAt { get; set; }

    /// <summary>
    /// Creates a <see cref="UserResponseDto"/> from a domain <see cref="User"/> entity.
    /// </summary>
    /// <param name="user">The source domain entity.</param>
    /// <returns>A DTO safe for returning to clients.</returns>
    public static UserResponseDto FromEntity(User user)
    {
        ArgumentNullException.ThrowIfNull(user);

        return new UserResponseDto
        {
            Id = user.Id,
            Email = user.Email,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Role = user.Role,
            IsEmailVerified = user.EmailVerifiedAt is not null,
            CreatedAt = user.CreatedAt,
        };
    }
}
