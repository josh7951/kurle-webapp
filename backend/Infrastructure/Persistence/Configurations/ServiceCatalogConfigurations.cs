//-----------------------------------------------------------------------
// <copyright file="ServiceCatalogConfigurations.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Infrastructure.Persistence.Configurations
{
    using Backend.Domain.Entities;
    using Microsoft.EntityFrameworkCore;
    using Microsoft.EntityFrameworkCore.Metadata.Builders;

    /// <summary>
    /// Configures the persistence mapping for the <see cref="ServiceCatalog"/> entity.
    /// </summary>
    public sealed class ServiceCatalogConfigurations : IEntityTypeConfiguration<ServiceCatalog>
    {
        /// <summary>
        /// Configures the entity of type <see cref="ServiceCatalog"/> to the database schema.
        /// </summary>
        /// <param name="builder">The entity type builder for <see cref="ServiceCatalog"/>.</param>
        public void Configure(EntityTypeBuilder<ServiceCatalog> builder)
        {
            ArgumentNullException.ThrowIfNull(builder);

            _ = builder.ToTable("ServiceCatalog");
            _ = builder.HasKey(entry => entry.Id);
            _ = builder.HasIndex(entry => entry.Name).IsUnique();

            _ = builder.Property(entry => entry.Name).IsRequired().HasMaxLength(128);
            _ = builder.Property(entry => entry.Kind).HasConversion<string>().IsRequired();
            _ = builder.Property(entry => entry.Description).HasMaxLength(512);
            _ = builder.Property(entry => entry.IsArchived).IsRequired();
            _ = builder.Property(entry => entry.CreatedAt).IsRequired();
            _ = builder.Property(entry => entry.UpdatedAt).IsRequired();

            _ = builder.HasOne(entry => entry.UpdatedByUser)
                .WithMany()
                .HasForeignKey(entry => entry.UpdatedByUserId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
