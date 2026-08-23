//-----------------------------------------------------------------------
// <copyright file="StylistProfile.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Domain.Entities;

/// <summary>
/// Represents a stylist profile in the application.
/// </summary>
public sealed class StylistProfile
{
    /// <summary>
    /// Gets or sets the unique identifier for the stylist profile.
    /// </summary>
    public Guid Id { get; set; } = Guid.NewGuid();

    /// <summary>
    /// Gets or sets the foreign key to the associated <see cref="User"/> entity.
    /// </summary>
    public Guid UserId { get; set; }

    /// <summary>
    /// Gets or sets the associated <see cref="User"/> entity.
    /// </summary>
    public User? User { get; set; }

    /// <summary>
    /// Gets or sets the display name for the stylist profile.
    /// </summary>
    public string DisplayName { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the business name of the stylist.
    /// </summary>
    public string BusinessName { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the biography of the stylist.
    /// </summary>
    public string Biography { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the phone number of the stylist.
    /// </summary>
    public string PhoneNumber { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the street address of the stylist.
    /// </summary>
    public string StreetAddress { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the city of the stylist.
    /// </summary>
    public string City { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the state of the stylist.
    /// </summary>
    public string State { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the zip code of the stylist.
    /// </summary>
    public string ZipCode { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the latitude of the stylist's location.
    /// </summary>
    public double? Latitude { get; set; }

    /// <summary>
    /// Gets or sets the longitude of the stylist's location.
    /// </summary>
    public double? Longitude { get; set; }

    /// <summary>
    /// Gets or sets a value indicating whether the profile is active; disabled profiles are hidden from search without deleting their history.
    /// </summary>
    public bool IsActive { get; set; } = true;

    /// <summary>
    /// Gets the collection of services offered by the stylist.
    /// </summary>
    public ICollection<StylistServices> Services { get; } = new List<StylistServices>();

    /// <summary>
    /// Gets the collection of service addons for the stylist.
    /// </summary>
    public ICollection<ServiceAddons> ServiceAddons { get; } = new List<ServiceAddons>();

    /// <summary>
    /// Gets the collection of portfolio items for the stylist.
    /// </summary>
    public ICollection<StylistPortfolio> Portfolio { get; } = new List<StylistPortfolio>();

    /// <summary>
    /// Gets the collection of reviews for the stylist.
    /// </summary>
    public ICollection<StylistReviews> Reviews { get; } = new List<StylistReviews>();

    /// <summary>
    /// Gets the collection of client favorites that reference this stylist profile.
    /// </summary>
    public ICollection<ClientFavoriteStylists> FavoritedByClients { get; } = new List<ClientFavoriteStylists>();

    /// <summary>
    /// Gets or sets the date and time when the stylist profile was created.
    /// </summary>
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    /// <summary>
    /// Gets or sets the date and time when the stylist profile was last updated.
    /// </summary>
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    /// <summary>
    /// Gets or sets the foreign key to the <see cref="User"/> who last updated this record (self or admin).
    /// </summary>
    public Guid? UpdatedByUserId { get; set; }

    /// <summary>
    /// Gets or sets the user who last updated this record.
    /// </summary>
    public User? UpdatedByUser { get; set; }
}
