//-----------------------------------------------------------------------
// <copyright file="ClientPreferredServicesConfigurations.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Infrastructure.Persistence.Configurations
{
    using Backend.Domain.Entities;
    using Microsoft.EntityFrameworkCore;
    using Microsoft.EntityFrameworkCore.Metadata.Builders;

    /// <summary>
    /// Configures the persistence mapping for the <see cref="ClientPreferredServices"/> join entity.
    /// </summary>
    public sealed class ClientPreferredServicesConfigurations : IEntityTypeConfiguration<ClientPreferredServices>
    {
        /// <summary>
        /// Configures the entity of type <see cref="ClientPreferredServices"/> to the database schema.
        /// </summary>
        /// <param name="builder">The entity type builder for <see cref="ClientPreferredServices"/>.</param>
        public void Configure(EntityTypeBuilder<ClientPreferredServices> builder)
        {
            ArgumentNullException.ThrowIfNull(builder);

            _ = builder.ToTable("ClientPreferredServices");
            _ = builder.HasKey(item => new { item.ClientProfileId, item.ServiceName });

            _ = builder.Property(item => item.ServiceName).IsRequired().HasMaxLength(128);

            _ = builder.HasOne(item => item.ClientProfile)
                .WithMany(profile => profile.PreferredServices)
                .HasForeignKey(item => item.ClientProfileId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
