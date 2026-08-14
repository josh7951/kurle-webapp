//-----------------------------------------------------------------------
// <copyright file="AppDbContext.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Infrastructure.Persistence
{
    using Backend.Domain.Entities;
    using Backend.Domain.Enums;
    using Microsoft.EntityFrameworkCore;
    using Microsoft.EntityFrameworkCore.ChangeTracking;

    /// <summary>
    /// EF Core database context for the backend application.
    /// </summary>
    public sealed class AppDbContext : DbContext
    {
        /// <summary>
        /// Initializes a new instance of the <see cref="AppDbContext"/> class.
        /// </summary>
        /// <param name="options">The configured options for this context instance.</param>
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        /// <summary>
        /// Gets or sets the users table.
        /// </summary>
        public DbSet<User> Users { get; set; }

        /// <summary>
        /// Gets or sets the client profiles table.
        /// </summary>
        public DbSet<ClientProfile> ClientProfiles { get; set; }

        /// <summary>
        /// Gets or sets the client preferred services join table.
        /// </summary>
        public DbSet<ClientPreferredServices> ClientPreferredServices { get; set; }

        /// <summary>
        /// Gets or sets the client favorite stylists join table.
        /// </summary>
        public DbSet<ClientFavoriteStylists> ClientFavoriteStylists { get; set; }

        /// <summary>
        /// Gets or sets the stylist profiles table.
        /// </summary>
        public DbSet<StylistProfile> StylistProfiles { get; set; }

        /// <summary>
        /// Gets or sets the standardized service/tag catalog table.
        /// </summary>
        public DbSet<ServiceCatalog> ServiceCatalog { get; set; }

        /// <summary>
        /// Gets or sets the stylist services table.
        /// </summary>
        public DbSet<StylistServices> StylistServices { get; set; }

        /// <summary>
        /// Gets or sets the service addons table.
        /// </summary>
        public DbSet<ServiceAddons> ServiceAddons { get; set; }

        /// <summary>
        /// Gets or sets the stylist portfolios table.
        /// </summary>
        public DbSet<StylistPortfolio> StylistPortfolios { get; set; }

        /// <summary>
        /// Gets or sets the stylist reviews table.
        /// </summary>
        public DbSet<StylistReviews> StylistReviews { get; set; }

        /// <inheritdoc/>
        public override int SaveChanges()
        {
            this.ValidateProfileRoleConsistency();
            return base.SaveChanges();
        }

        /// <inheritdoc/>
        public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            this.ValidateProfileRoleConsistency();
            return base.SaveChangesAsync(cancellationToken);
        }

        /// <summary>
        /// Configures the EF Core model.
        /// </summary>
        /// <param name="modelBuilder">The model builder used to configure entities.</param>
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            ArgumentNullException.ThrowIfNull(modelBuilder);
            _ = modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

            base.OnModelCreating(modelBuilder);
        }

        private void ValidateProfileRoleConsistency()
        {
            HashSet<Guid> relevantUserIds = new ();

            foreach (EntityEntry<User> userEntry in this.ChangeTracker.Entries<User>())
            {
                if (userEntry.State is EntityState.Added or EntityState.Modified)
                {
                    relevantUserIds.Add(userEntry.Entity.Id);
                }
            }

            foreach (EntityEntry<ClientProfile> clientEntry in this.ChangeTracker.Entries<ClientProfile>())
            {
                if (clientEntry.State is not EntityState.Deleted)
                {
                    relevantUserIds.Add(clientEntry.Entity.UserId);
                }
            }

            foreach (EntityEntry<StylistProfile> stylistEntry in this.ChangeTracker.Entries<StylistProfile>())
            {
                if (stylistEntry.State is not EntityState.Deleted)
                {
                    relevantUserIds.Add(stylistEntry.Entity.UserId);
                }
            }

            if (relevantUserIds.Count == 0)
            {
                return;
            }

            Dictionary<Guid, UserRole> rolesByUserId = this.Users
                .AsNoTracking()
                .Where(user => relevantUserIds.Contains(user.Id))
                .ToDictionary(user => user.Id, user => user.Role);

            foreach (EntityEntry<User> userEntry in this.ChangeTracker.Entries<User>())
            {
                if (userEntry.State is EntityState.Added or EntityState.Modified)
                {
                    rolesByUserId[userEntry.Entity.Id] = userEntry.Entity.Role;
                }
            }

            HashSet<Guid> clientProfileUsers = this.ClientProfiles
                .AsNoTracking()
                .Where(profile => relevantUserIds.Contains(profile.UserId))
                .Select(profile => profile.UserId)
                .Distinct()
                .ToHashSet();

            HashSet<Guid> stylistProfileUsers = this.StylistProfiles
                .AsNoTracking()
                .Where(profile => relevantUserIds.Contains(profile.UserId))
                .Select(profile => profile.UserId)
                .Distinct()
                .ToHashSet();

            foreach (EntityEntry<ClientProfile> clientEntry in this.ChangeTracker.Entries<ClientProfile>())
            {
                if (clientEntry.State is EntityState.Deleted)
                {
                    continue;
                }

                if (rolesByUserId.TryGetValue(clientEntry.Entity.UserId, out UserRole role) && role != UserRole.Customer)
                {
                    throw new DbUpdateException($"ClientProfile {clientEntry.Entity.Id} requires a User with Role = Customer.");
                }
            }

            foreach (EntityEntry<StylistProfile> stylistEntry in this.ChangeTracker.Entries<StylistProfile>())
            {
                if (stylistEntry.State is EntityState.Deleted)
                {
                    continue;
                }

                if (rolesByUserId.TryGetValue(stylistEntry.Entity.UserId, out UserRole role) && role != UserRole.Provider)
                {
                    throw new DbUpdateException($"StylistProfile {stylistEntry.Entity.Id} requires a User with Role = Provider.");
                }
            }

            foreach (KeyValuePair<Guid, UserRole> userRole in rolesByUserId)
            {
                bool hasClientProfile = clientProfileUsers.Contains(userRole.Key) || this.ChangeTracker.Entries<ClientProfile>().Any(entry => entry.Entity.UserId == userRole.Key && entry.State is not EntityState.Deleted);
                bool hasStylistProfile = stylistProfileUsers.Contains(userRole.Key) || this.ChangeTracker.Entries<StylistProfile>().Any(entry => entry.Entity.UserId == userRole.Key && entry.State is not EntityState.Deleted);

                if (userRole.Value == UserRole.Customer && hasStylistProfile)
                {
                    throw new DbUpdateException($"User {userRole.Key} cannot be Customer and also have a StylistProfile.");
                }

                if (userRole.Value == UserRole.Provider && hasClientProfile)
                {
                    throw new DbUpdateException($"User {userRole.Key} cannot be Provider and also have a ClientProfile.");
                }

                if (userRole.Value == UserRole.Admin && (hasClientProfile || hasStylistProfile))
                {
                    throw new DbUpdateException($"User {userRole.Key} cannot be Admin and also have a profile.");
                }
            }
        }
    }
}
