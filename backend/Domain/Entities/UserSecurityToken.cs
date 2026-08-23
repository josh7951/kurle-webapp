//-----------------------------------------------------------------------
// <copyright file="UserSecurityToken.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Domain.Entities;

using Backend.Domain.Enums;

/// <summary>
/// Represents a single-use, expiring token issued to a user for an out-of-band flow such as email verification or password reset.
/// </summary>
public sealed class UserSecurityToken
{
    /// <summary>
    /// Gets or sets the unique identifier for the token record.
    /// </summary>
    public Guid Id { get; set; } = Guid.NewGuid();

    /// <summary>
    /// Gets or sets the foreign key to the <see cref="User"/> the token was issued to.
    /// </summary>
    public Guid UserId { get; set; }

    /// <summary>
    /// Gets or sets the user the token was issued to.
    /// </summary>
    public User? User { get; set; }

    /// <summary>
    /// Gets or sets the flow this token authorizes.
    /// </summary>
    public SecurityTokenPurpose Purpose { get; set; }

    /// <summary>
    /// Gets or sets the uppercase hexadecimal SHA-256 hash of the token; the raw token is never persisted.
    /// </summary>
    public string TokenHash { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the date and time after which the token is no longer valid.
    /// </summary>
    public DateTime ExpiresAt { get; set; }

    /// <summary>
    /// Gets or sets the date and time the token was redeemed or invalidated, or <see langword="null"/> while it remains usable.
    /// </summary>
    public DateTime? ConsumedAt { get; set; }

    /// <summary>
    /// Gets or sets the date and time when the token was issued.
    /// </summary>
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
