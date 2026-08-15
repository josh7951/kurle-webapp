//-----------------------------------------------------------------------
// <copyright file="StylistServicesConfigurations.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Infrastructure.Persistence.Configurations
{
    using Backend.Domain.Entities;
    using Microsoft.EntityFrameworkCore;
    using Microsoft.EntityFrameworkCore.Metadata.Builders;

    /// <summary>
    /// Configures the persistence mapping for the <see cref="StylistServices"/> entity.
    /// </summary>
    public sealed class StylistServicesConfigurations : IEntityTypeConfiguration<StylistServices>
    {
        /// <summary>
        /// Configures the entity of type <see cref="StylistServices"/> to the database schema.
        /// </summary>
        /// <param name="builder">The entity type builder for <see cref="StylistServices"/>.</param>
        public void Configure(EntityTypeBuilder<StylistServices> builder)
        {
            ArgumentNullException.ThrowIfNull(builder);

            _ = builder.ToTable("StylistServices");
            _ = builder.HasKey(service => service.Id);
            _ = builder.HasIndex(service => new { service.StylistProfileId, service.ServiceCatalogId }).IsUnique();

            _ = builder.Property(service => service.Notes).HasMaxLength(512);
            _ = builder.Property(service => service.Price).HasColumnType("decimal(10,2)").IsRequired();
            _ = builder.Property(service => service.DurationMinutes).IsRequired();
            _ = builder.Property(service => service.IsActive).IsRequired().HasDefaultValue(true);
            _ = builder.Property(service => service.CreatedAt).IsRequired();
            _ = builder.Property(service => service.UpdatedAt).IsRequired();

            _ = builder.HasOne(service => service.StylistProfile)
                .WithMany(profile => profile.Services)
                .HasForeignKey(service => service.StylistProfileId)
                .OnDelete(DeleteBehavior.Cascade);

            _ = builder.HasOne(service => service.ServiceCatalog)
                .WithMany(catalog => catalog.StylistServices)
                .HasForeignKey(service => service.ServiceCatalogId)
                .OnDelete(DeleteBehavior.Restrict);

            _ = builder.HasOne(service => service.UpdatedByUser)
                .WithMany()
                .HasForeignKey(service => service.UpdatedByUserId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
