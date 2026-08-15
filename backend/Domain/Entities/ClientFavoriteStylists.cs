//-----------------------------------------------------------------------
// <copyright file="ClientFavoriteStylists.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Domain.Entities;

/// <summary>
/// Represents a favorite stylist for a client profile in the application.
/// This will be a join table between ClientProfile and their favorite stylists.
/// </summary>
public sealed class ClientFavoriteStylists
{
    /// <summary>
    /// Gets or sets the foreign key to the associated <see cref="ClientProfile"/> entity.
    /// </summary>
    public Guid ClientProfileId { get; set; }

    /// <summary>
    /// Gets or sets the associated <see cref="ClientProfile"/> entity.
    /// </summary>
    public ClientProfile? ClientProfile { get; set; }

    /// <summary>
    /// Gets or sets the foreign key for the favorited stylist user.
    /// </summary>
    public Guid StylistUserId { get; set; }

    /// <summary>
    /// Gets or sets the stylist user linked by this favorite row.
    /// </summary>
    public User? StylistUser { get; set; }

    /// <summary>
    /// Gets or sets the date and time when this stylist was favorited.
    /// </summary>
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
