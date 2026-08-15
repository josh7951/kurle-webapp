//-----------------------------------------------------------------------
// <copyright file="StylistReviewsConfigurations.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Infrastructure.Persistence.Configurations
{
    using Backend.Domain.Entities;
    using Microsoft.EntityFrameworkCore;
    using Microsoft.EntityFrameworkCore.Metadata.Builders;

    /// <summary>
    /// Configures the persistence mapping for the <see cref="StylistReviews"/> entity.
    /// </summary>
    public sealed class StylistReviewsConfigurations : IEntityTypeConfiguration<StylistReviews>
    {
        /// <summary>
        /// Configures the entity of type <see cref="StylistReviews"/> to the database schema.
        /// </summary>
        /// <param name="builder">The entity type builder for <see cref="StylistReviews"/>.</param>
        public void Configure(EntityTypeBuilder<StylistReviews> builder)
        {
            ArgumentNullException.ThrowIfNull(builder);

            _ = builder.ToTable("StylistReviews", t => t.HasCheckConstraint("CK_StylistReviews_Rating_Range", "\"Rating\" BETWEEN 1 AND 5"));
            _ = builder.HasKey(review => review.Id);

            _ = builder.Property(review => review.Rating).IsRequired();
            _ = builder.Property(review => review.Comment).HasMaxLength(1024);
            _ = builder.Property(review => review.CreatedAt).IsRequired();

            _ = builder.HasOne(review => review.StylistProfile)
                .WithMany(profile => profile.Reviews)
                .HasForeignKey(review => review.StylistProfileId)
                .OnDelete(DeleteBehavior.Cascade);

            _ = builder.HasOne(review => review.ReviewerClientProfile)
                .WithMany(profile => profile.WrittenReviews)
                .HasForeignKey(review => review.ReviewerClientProfileId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
