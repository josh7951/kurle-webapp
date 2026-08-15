//-----------------------------------------------------------------------
// <copyright file="ServiceCatalog.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Domain.Entities;

using Backend.Domain.Enums;

/// <summary>
/// Represents a standardized, admin-managed service/tag (e.g. "Box Braids") that stylists
/// attach to their profile. This is the single source of truth for service naming so
/// clients can search across stylists for the same service.
/// </summary>
public sealed class ServiceCatalog
{
    /// <summary>
    /// Gets or sets the unique identifier for the catalog entry.
    /// </summary>
    public Guid Id { get; set; } = Guid.NewGuid();

    /// <summary>
    /// Gets or sets the standardized display name of the service (e.g. "Box Braids").
    /// </summary>
    public string Name { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the category this entry belongs to.
    /// </summary>
    public TagKind Kind { get; set; } = TagKind.Specialty;

    /// <summary>
    /// Gets or sets the general description shown to clients (booking notes, prep info, etc.).
    /// </summary>
    public string Description { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets a value indicating whether this entry has been archived by an admin
    /// and should no longer be selectable by stylists, while remaining valid for existing rows.
    /// </summary>
    public bool IsArchived { get; set; }

    /// <summary>
    /// Gets the collection of stylist services that reference this catalog entry.
    /// </summary>
    public ICollection<StylistServices> StylistServices { get; } = new List<StylistServices>();

    /// <summary>
    /// Gets the collection of service addons that reference this catalog entry.
    /// </summary>
    public ICollection<ServiceAddons> ServiceAddons { get; } = new List<ServiceAddons>();

    /// <summary>
    /// Gets or sets the date and time when the catalog entry was created.
    /// </summary>
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    /// <summary>
    /// Gets or sets the date and time when the catalog entry was last updated.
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
