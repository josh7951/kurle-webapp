//-----------------------------------------------------------------------
// <copyright file="ServiceAddonsConfigurations.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Infrastructure.Persistence.Configurations
{
    using Backend.Domain.Entities;
    using Microsoft.EntityFrameworkCore;
    using Microsoft.EntityFrameworkCore.Metadata.Builders;

    /// <summary>
    /// Configures the persistence mapping for the <see cref="ServiceAddons"/> entity.
    /// </summary>
    public sealed class ServiceAddonsConfigurations : IEntityTypeConfiguration<ServiceAddons>
    {
        /// <summary>
        /// Configures the entity of type <see cref="ServiceAddons"/> to the database schema.
        /// </summary>
        /// <param name="builder">The entity type builder for <see cref="ServiceAddons"/>.</param>
        public void Configure(EntityTypeBuilder<ServiceAddons> builder)
        {
            ArgumentNullException.ThrowIfNull(builder);

            _ = builder.ToTable("ServiceAddons");
            _ = builder.HasKey(addon => addon.Id);

            _ = builder.Property(addon => addon.Price).HasColumnType("decimal(10,2)").IsRequired();
            _ = builder.Property(addon => addon.DurationMinutes).IsRequired();
            _ = builder.Property(addon => addon.CreatedAt).IsRequired();

            _ = builder.HasOne(addon => addon.StylistProfile)
                .WithMany(profile => profile.ServiceAddons)
                .HasForeignKey(addon => addon.StylistProfileId)
                .OnDelete(DeleteBehavior.Cascade);

            _ = builder.HasOne(addon => addon.StylistService)
                .WithMany(service => service.Addons)
                .HasForeignKey(addon => addon.StylistServiceId)
                .OnDelete(DeleteBehavior.Cascade);

            _ = builder.HasOne(addon => addon.ServiceCatalog)
                .WithMany(catalog => catalog.ServiceAddons)
                .HasForeignKey(addon => addon.ServiceCatalogId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
