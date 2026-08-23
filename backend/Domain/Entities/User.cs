//-----------------------------------------------------------------------
// <copyright file="User.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Domain.Entities;

using Backend.Domain.Enums;

/// <summary>
/// Represents an application user persisted in the database.
/// </summary>
public sealed class User
{
    /// <summary>
    /// Gets or sets the unique identifier for the user.
    /// </summary>
    public Guid Id { get; set; } = Guid.NewGuid();

    /// <summary>
    /// Gets or sets the email address of the user, in the casing originally supplied.
    /// </summary>
    public string Email { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the uppercase-invariant form of <see cref="Email"/> used to enforce case-insensitive uniqueness and lookups.
    /// </summary>
    public string NormalizedEmail { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the hashed password of the user.
    /// </summary>
    public string PasswordHash { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the first name of the user.
    /// </summary>
    public string FirstName { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the last name of the user.
    /// </summary>
    public string LastName { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the date of birth of the user.
    /// </summary>
    public DateOnly? DateOfBirth { get; set; }

    /// <summary>
    /// Gets or sets the role of the user in the application.
    /// </summary>
    public UserRole Role { get; set; } = UserRole.Client;

    /// <summary>
    /// Gets or sets a value indicating whether the account is active; disabled accounts are suspended without deleting their history.
    /// </summary>
    public bool IsActive { get; set; } = true;

    /// <summary>
    /// Gets or sets the date and time when the user accepted the terms of service during account creation.
    /// </summary>
    public DateTime? TermsAcceptedAt { get; set; }

    /// <summary>
    /// Gets or sets the date and time when the user confirmed ownership of <see cref="Email"/>, or <see langword="null"/> when unverified.
    /// </summary>
    public DateTime? EmailVerifiedAt { get; set; }

    /// <summary>
    /// Gets the collection of security tokens issued to this user.
    /// </summary>
    public ICollection<UserSecurityToken> SecurityTokens { get; } = new List<UserSecurityToken>();

    /// <summary>
    /// Gets or sets the date and time when the user was created.
    /// </summary>
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    /// <summary>
    /// Gets or sets the date and time when the user was last updated.
    /// </summary>
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    /// <summary>
    /// Gets or sets the foreign key to the admin <see cref="User"/> who last updated this record.
    /// </summary>
    public Guid? UpdatedByUserId { get; set; }

    /// <summary>
    /// Gets or sets the admin user who last updated this record.
    /// </summary>
    public User? UpdatedByUser { get; set; }
}
