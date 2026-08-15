//-----------------------------------------------------------------------
// <copyright file="StylistReviews.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Domain.Entities;

/// <summary>
/// Represents a client review left on a stylist profile.
/// </summary>
public sealed class StylistReviews
{
    /// <summary>
    /// Gets or sets the unique identifier for the review.
    /// </summary>
    public Guid Id { get; set; } = Guid.NewGuid();

    /// <summary>
    /// Gets or sets the foreign key to the reviewed <see cref="StylistProfile"/> entity.
    /// </summary>
    public Guid StylistProfileId { get; set; }

    /// <summary>
    /// Gets or sets the reviewed <see cref="StylistProfile"/> entity.
    /// </summary>
    public StylistProfile? StylistProfile { get; set; }

    /// <summary>
    /// Gets or sets the foreign key to the reviewing <see cref="ClientProfile"/> entity.
    /// </summary>
    public Guid ReviewerClientProfileId { get; set; }

    /// <summary>
    /// Gets or sets the reviewing <see cref="ClientProfile"/> entity.
    /// </summary>
    public ClientProfile? ReviewerClientProfile { get; set; }

    /// <summary>
    /// Gets or sets the star rating given, from 1 to 5.
    /// </summary>
    public int Rating { get; set; }

    /// <summary>
    /// Gets or sets the written comment for the review.
    /// </summary>
    public string Comment { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the date and time when the review was created.
    /// </summary>
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
