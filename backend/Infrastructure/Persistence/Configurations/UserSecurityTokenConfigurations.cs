//-----------------------------------------------------------------------
// <copyright file="UserSecurityTokenConfigurations.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Infrastructure.Persistence.Configurations
{
    using Backend.Domain.Entities;
    using Microsoft.EntityFrameworkCore;
    using Microsoft.EntityFrameworkCore.Metadata.Builders;

    /// <summary>
    /// Configures the persistence mapping for the <see cref="UserSecurityToken"/> entity.
    /// </summary>
    public sealed class UserSecurityTokenConfigurations : IEntityTypeConfiguration<UserSecurityToken>
    {
        /// <summary>
        /// Configures the entity of type <see cref="UserSecurityToken"/> to the database schema.
        /// </summary>
        /// <param name="builder">The entity type builder for <see cref="UserSecurityToken"/>.</param>
        public void Configure(EntityTypeBuilder<UserSecurityToken> builder)
        {
            ArgumentNullException.ThrowIfNull(builder);

            _ = builder.ToTable("UserSecurityTokens");
            _ = builder.HasKey(token => token.Id);

            _ = builder.Property(token => token.Purpose).HasConversion<string>().IsRequired();
            _ = builder.Property(token => token.TokenHash).IsRequired().HasMaxLength(64);
            _ = builder.Property(token => token.ExpiresAt).IsRequired();
            _ = builder.Property(token => token.CreatedAt).IsRequired();

            // Guards redemption: if a concurrent request already flipped this from null, the losing
            // SaveChanges call detects the stale read and throws instead of silently double-consuming.
            _ = builder.Property(token => token.ConsumedAt).IsConcurrencyToken();

            // Redemption looks the token up by hash alone; the purpose is included so a token
            // minted for one flow can never be redeemed in another.
            _ = builder.HasIndex(token => new { token.TokenHash, token.Purpose });

            // Serves outstanding-token invalidation and per-user request throttling.
            _ = builder.HasIndex(token => new { token.UserId, token.Purpose });

            _ = builder.HasOne(token => token.User)
                .WithMany(user => user.SecurityTokens)
                .HasForeignKey(token => token.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
