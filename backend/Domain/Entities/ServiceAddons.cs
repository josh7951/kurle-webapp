//-----------------------------------------------------------------------
// <copyright file="ServiceAddons.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Domain.Entities;

/// <summary>
/// Represents an optional addon (e.g. edge trim) that can be attached to a <see cref="StylistServices"/>.
/// </summary>
public sealed class ServiceAddons
{
    /// <summary>
    /// Gets or sets the unique identifier for the addon.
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
    /// Gets or sets the foreign key to the <see cref="StylistServices"/> this addon belongs to.
    /// </summary>
    public Guid StylistServiceId { get; set; }

    /// <summary>
    /// Gets or sets the <see cref="StylistServices"/> this addon belongs to.
    /// </summary>
    public StylistServices? StylistService { get; set; }

    /// <summary>
    /// Gets or sets the foreign key to the standardized <see cref="Entities.ServiceCatalog"/> entry.
    /// </summary>
    public Guid ServiceCatalogId { get; set; }

    /// <summary>
    /// Gets or sets the standardized <see cref="Entities.ServiceCatalog"/> entry this addon represents.
    /// </summary>
    public ServiceCatalog? ServiceCatalog { get; set; }

    /// <summary>
    /// Gets or sets the additional price of the addon.
    /// </summary>
    public decimal Price { get; set; }

    /// <summary>
    /// Gets or sets the additional duration the addon adds, in minutes.
    /// </summary>
    public int DurationMinutes { get; set; }

    /// <summary>
    /// Gets or sets the date and time when the addon was created.
    /// </summary>
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
