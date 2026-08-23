//-----------------------------------------------------------------------
// <copyright file="UserConfigurations.cs" company="Kurle University">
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
    /// Configures the persistence mapping for the <see cref="User"/> entity.
    /// </summary>
    public sealed class UserConfigurations : IEntityTypeConfiguration<User>
    {
        /// <summary>
        /// Configures the entity of type <see cref="User"/> to the database schema.
        /// </summary>
        /// <param name="builder">The entity type builder for <see cref="User"/>.</param>
        public void Configure(EntityTypeBuilder<User> builder)
        {
            ArgumentNullException.ThrowIfNull(builder);
            _ = builder.ToTable("Users");
            _ = builder.HasKey(u => u.Id);
            _ = builder.HasIndex(u => u.NormalizedEmail).IsUnique();

            _ = builder.Property(u => u.Email).IsRequired().HasMaxLength(UserConstraints.EmailMaxLength);
            _ = builder.Property(u => u.NormalizedEmail).IsRequired().HasMaxLength(UserConstraints.EmailMaxLength);
            _ = builder.Property(u => u.PasswordHash).IsRequired();
            _ = builder.Property(u => u.FirstName).IsRequired().HasMaxLength(UserConstraints.NameMaxLength);
            _ = builder.Property(u => u.LastName).IsRequired().HasMaxLength(UserConstraints.NameMaxLength);
            _ = builder.Property(u => u.Role).HasConversion<string>().IsRequired();
            _ = builder.Property(u => u.CreatedAt).IsRequired();
            _ = builder.Property(u => u.UpdatedAt).IsRequired();
            _ = builder.Property(u => u.IsActive).IsRequired().HasDefaultValue(true);

            _ = builder.HasOne(u => u.UpdatedByUser)
                .WithMany()
                .HasForeignKey(u => u.UpdatedByUserId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
