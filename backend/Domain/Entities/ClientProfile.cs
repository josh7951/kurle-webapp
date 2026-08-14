//-----------------------------------------------------------------------
// <copyright file="ClientProfile.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Domain.Entities;

/// <summary>
/// Represents a client profile in the application.
/// </summary>
public sealed class ClientProfile
{
    /// <summary>
    /// Gets or sets the unique identifier for the client profile.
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
    /// Gets or sets the display name for the client profile.
    /// </summary>
    public string DisplayName { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the client profile's phone number.
    /// </summary>
    public string PhoneNumber { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the client profile's Zip Code (for searching for stylists in the nearby area).
    /// </summary>
    public string ZipCode { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets a value indicating whether the profile is active; disabled profiles are hidden without deleting their history.
    /// </summary>
    public bool IsActive { get; set; } = true;

    /// <summary>
    /// Gets the collection of preferred services for the client profile.
    /// </summary>
    public ICollection<ClientPreferredServices> PreferredServices { get; } = new List<ClientPreferredServices>();

    /// <summary>
    /// Gets the collection of favorite stylists for the client profile.
    /// </summary>
    public ICollection<ClientFavoriteStylists> FavoriteStylists { get; } = new List<ClientFavoriteStylists>();

    /// <summary>
    /// Gets the collection of stylist reviews written by the client profile.
    /// </summary>
    public ICollection<StylistReviews> WrittenReviews { get; } = new List<StylistReviews>();

    /// <summary>
    /// Gets or sets the date and time when the client profile was created.
    /// </summary>
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    /// <summary>
    /// Gets or sets the date and time when the client profile was last updated.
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
