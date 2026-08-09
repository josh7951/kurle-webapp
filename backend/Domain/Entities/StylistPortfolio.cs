//-----------------------------------------------------------------------
// <copyright file="StylistPortfolio.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Domain.Entities;

/// <summary>
/// Represents a single work photo in a stylist's portfolio.
/// </summary>
public sealed class StylistPortfolio
{
    /// <summary>
    /// Gets or sets the unique identifier for the portfolio item.
    /// </summary>
    public Guid Id { get; set; } = Guid.NewGuid();

    /// <summary>
    /// Gets or sets the foreign key to the owning <see cref="StylistProfile"/> entity.
    /// </summary>
    public Guid StylistProfileId { get; set; }

    /// <summary>
    /// Gets or sets the owning <see cref="StylistProfile"/> entity.
    /// </summary>
    public StylistProfile? StylistProfile { get; set; }

    /// <summary>
    /// Gets or sets the URL of the uploaded photo.
    /// </summary>
#pragma warning disable CA1056 // stored/served as a plain string, not constructed as a Uri
    public string ImageUrl { get; set; } = string.Empty;
#pragma warning restore CA1056

    /// <summary>
    /// Gets or sets the caption describing the photo.
    /// </summary>
    public string Caption { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the date and time when the photo was uploaded.
    /// </summary>
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
