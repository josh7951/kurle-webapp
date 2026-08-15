//-----------------------------------------------------------------------
// <copyright file="StylistServices.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Domain.Entities;

/// <summary>
/// Represents a single service offered by a stylist (e.g. braids, edge trim).
/// </summary>
public sealed class StylistServices
{
    /// <summary>
    /// Gets or sets the unique identifier for the service.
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
    /// Gets or sets the foreign key to the standardized <see cref="Entities.ServiceCatalog"/> entry.
    /// </summary>
    public Guid ServiceCatalogId { get; set; }

    /// <summary>
    /// Gets or sets the standardized <see cref="Entities.ServiceCatalog"/> entry this service represents.
    /// </summary>
    public ServiceCatalog? ServiceCatalog { get; set; }

    /// <summary>
    /// Gets or sets this stylist's own booking notes for the service (prep info, overrides, etc.).
    /// </summary>
    public string Notes { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the price of the service.
    /// </summary>
    public decimal Price { get; set; }

    /// <summary>
    /// Gets or sets the expected duration of the service, in minutes.
    /// </summary>
    public int DurationMinutes { get; set; }

    /// <summary>
    /// Gets or sets a value indicating whether the service is active; disabled services are hidden without deleting pricing history or addons.
    /// </summary>
    public bool IsActive { get; set; } = true;

    /// <summary>
    /// Gets the collection of addons available for this service.
    /// </summary>
    public ICollection<ServiceAddons> Addons { get; } = new List<ServiceAddons>();

    /// <summary>
    /// Gets or sets the date and time when the service was created.
    /// </summary>
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    /// <summary>
    /// Gets or sets the date and time when the service was last updated.
    /// </summary>
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    /// <summary>
    /// Gets or sets the foreign key to the <see cref="User"/> who last updated this record (owning stylist or admin).
    /// </summary>
    public Guid? UpdatedByUserId { get; set; }

    /// <summary>
    /// Gets or sets the user who last updated this record.
    /// </summary>
    public User? UpdatedByUser { get; set; }
}
