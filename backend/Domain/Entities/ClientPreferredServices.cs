//-----------------------------------------------------------------------
// <copyright file="ClientPreferredServices.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Domain.Entities;

/// <summary>
/// Represents a preferred service for a client profile in the application.
/// This will be a join table between ClientProfile and the services they prefer.
/// </summary>
public sealed class ClientPreferredServices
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
    /// Gets or sets the name of the preferred service.
    /// </summary>
    public string ServiceName { get; set; } = string.Empty;
}
