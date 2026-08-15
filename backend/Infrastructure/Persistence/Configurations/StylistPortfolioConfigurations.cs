//-----------------------------------------------------------------------
// <copyright file="StylistPortfolioConfigurations.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Infrastructure.Persistence.Configurations
{
    using Backend.Domain.Entities;
    using Microsoft.EntityFrameworkCore;
    using Microsoft.EntityFrameworkCore.Metadata.Builders;

    /// <summary>
    /// Configures the persistence mapping for the <see cref="StylistPortfolio"/> entity.
    /// </summary>
    public sealed class StylistPortfolioConfigurations : IEntityTypeConfiguration<StylistPortfolio>
    {
        /// <summary>
        /// Configures the entity of type <see cref="StylistPortfolio"/> to the database schema.
        /// </summary>
        /// <param name="builder">The entity type builder for <see cref="StylistPortfolio"/>.</param>
        public void Configure(EntityTypeBuilder<StylistPortfolio> builder)
        {
            ArgumentNullException.ThrowIfNull(builder);

            _ = builder.ToTable("StylistPortfolios");
            _ = builder.HasKey(item => item.Id);

            _ = builder.Property(item => item.ImageUrl).IsRequired().HasMaxLength(2048);
            _ = builder.Property(item => item.Caption).HasMaxLength(256);
            _ = builder.Property(item => item.CreatedAt).IsRequired();

            _ = builder.HasOne(item => item.StylistProfile)
                .WithMany(profile => profile.Portfolio)
                .HasForeignKey(item => item.StylistProfileId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
