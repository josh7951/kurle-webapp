//-----------------------------------------------------------------------
// <copyright file="ClientProfileConfigurations.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Infrastructure.Persistence.Configurations
{
    using Backend.Domain.Constants;
    using Backend.Domain.Entities;
    using Microsoft.EntityFrameworkCore;
    using Microsoft.EntityFrameworkCore.Metadata.Builders;

    /// <summary>
    /// Configures the persistence mapping for the <see cref="ClientProfile"/> entity.
    /// </summary>
    public sealed class ClientProfileConfigurations : IEntityTypeConfiguration<ClientProfile>
    {
        /// <summary>
        /// Configures the entity of type <see cref="ClientProfile"/> to the database schema.
        /// </summary>
        /// <param name="builder">The entity type builder for <see cref="ClientProfile"/>.</param>
        public void Configure(EntityTypeBuilder<ClientProfile> builder)
        {
            ArgumentNullException.ThrowIfNull(builder);

            _ = builder.ToTable("ClientProfiles");
            _ = builder.HasKey(profile => profile.Id);
            _ = builder.HasIndex(profile => profile.UserId).IsUnique();

            _ = builder.Property(profile => profile.DisplayName).IsRequired().HasMaxLength(ProfileConstraints.DisplayNameMaxLength);
            _ = builder.Property(profile => profile.PhoneNumber).HasMaxLength(ProfileConstraints.PhoneNumberMaxLength);
            _ = builder.Property(profile => profile.ZipCode).IsRequired().HasMaxLength(ProfileConstraints.ZipCodeMaxLength);
            _ = builder.Property(profile => profile.IsActive).IsRequired().HasDefaultValue(true);
            _ = builder.Property(profile => profile.CreatedAt).IsRequired();
            _ = builder.Property(profile => profile.UpdatedAt).IsRequired();

            _ = builder.HasOne(profile => profile.User)
                .WithMany()
                .HasForeignKey(profile => profile.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            _ = builder.HasOne(profile => profile.UpdatedByUser)
                .WithMany()
                .HasForeignKey(profile => profile.UpdatedByUserId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
