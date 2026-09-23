//-----------------------------------------------------------------------
// <copyright file="ClientFavoriteStylistsConfigurations.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Infrastructure.Persistence.Configurations
{
    using Backend.Domain.Entities;
    using Microsoft.EntityFrameworkCore;
    using Microsoft.EntityFrameworkCore.Metadata.Builders;

    /// <summary>
    /// Configures the persistence mapping for the <see cref="ClientFavoriteStylists"/> join entity.
    /// </summary>
    public sealed class ClientFavoriteStylistsConfigurations : IEntityTypeConfiguration<ClientFavoriteStylists>
    {
        /// <summary>
        /// Configures the entity of type <see cref="ClientFavoriteStylists"/> to the database schema.
        /// </summary>
        /// <param name="builder">The entity type builder for <see cref="ClientFavoriteStylists"/>.</param>
        public void Configure(EntityTypeBuilder<ClientFavoriteStylists> builder)
        {
            ArgumentNullException.ThrowIfNull(builder);

            _ = builder.ToTable("ClientFavoriteStylists");
            _ = builder.HasKey(item => new { item.ClientProfileId, item.StylistProfileId });

            _ = builder.Property(item => item.CreatedAt).IsRequired();

            _ = builder.HasOne(item => item.ClientProfile)
                .WithMany(profile => profile.FavoriteStylists)
                .HasForeignKey(item => item.ClientProfileId)
                .OnDelete(DeleteBehavior.Cascade);

            _ = builder.HasOne(item => item.StylistProfile)
                .WithMany(profile => profile.FavoritedByClients)
                .HasForeignKey(item => item.StylistProfileId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
