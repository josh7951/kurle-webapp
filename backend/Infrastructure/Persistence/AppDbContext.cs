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
        /// Gets or sets the user security tokens table.
        /// </summary>
        public DbSet<UserSecurityToken> UserSecurityTokens { get; set; }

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
        public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            await this.ValidateProfileRoleConsistencyAsync(cancellationToken).ConfigureAwait(false);
            return await base.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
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

        /// <summary>
        /// Validates the consistency between user roles and their associated profiles.
        /// </summary>
        private void ValidateProfileRoleConsistency()
        {
            HashSet<Guid> relevantUserIds = this.GetRelevantProfileRoleUserIds();
            if (relevantUserIds.Count == 0)
            {
                return;
            }

            Dictionary<Guid, UserRole> rolesByUserId = this.Users
                .AsNoTracking()
                .Where(user => relevantUserIds.Contains(user.Id))
                .Select(user => new { user.Id, user.Role })
                .ToDictionary(user => user.Id, user => user.Role);

            HashSet<Guid> clientProfileUsers = new(this.ClientProfiles
                .AsNoTracking()
                .Where(profile => relevantUserIds.Contains(profile.UserId))
                .Select(profile => profile.UserId)
                .Distinct());

            HashSet<Guid> stylistProfileUsers = new(this.StylistProfiles
                .AsNoTracking()
                .Where(profile => relevantUserIds.Contains(profile.UserId))
                .Select(profile => profile.UserId)
                .Distinct());

            this.ApplyProfileRoleConsistencyRules(rolesByUserId, clientProfileUsers, stylistProfileUsers);
        }

        /// <summary>
        /// Validates the consistency between user roles and their associated profiles asynchronously.
        /// </summary>
        /// <param name="cancellationToken">The cancellation token.</param>
        /// <returns>A task representing the asynchronous operation.</returns>
        private async Task ValidateProfileRoleConsistencyAsync(CancellationToken cancellationToken)
        {
            HashSet<Guid> relevantUserIds = this.GetRelevantProfileRoleUserIds();
            if (relevantUserIds.Count == 0)
            {
                return;
            }

            // Projected before materializing: ToDictionaryAsync applies its selectors client-side, so without
            // this the query would SELECT every User column to read two of them.
            Dictionary<Guid, UserRole> rolesByUserId = await this.Users
                .AsNoTracking()
                .Where(user => relevantUserIds.Contains(user.Id))
                .Select(user => new { user.Id, user.Role })
                .ToDictionaryAsync(user => user.Id, user => user.Role, cancellationToken)
                .ConfigureAwait(false);

            HashSet<Guid> clientProfileUsers = new(await this.ClientProfiles
                .AsNoTracking()
                .Where(profile => relevantUserIds.Contains(profile.UserId))
                .Select(profile => profile.UserId)
                .Distinct()
                .ToListAsync(cancellationToken)
                .ConfigureAwait(false));

            HashSet<Guid> stylistProfileUsers = new(await this.StylistProfiles
                .AsNoTracking()
                .Where(profile => relevantUserIds.Contains(profile.UserId))
                .Select(profile => profile.UserId)
                .Distinct()
                .ToListAsync(cancellationToken)
                .ConfigureAwait(false));

            this.ApplyProfileRoleConsistencyRules(rolesByUserId, clientProfileUsers, stylistProfileUsers);
        }

        /// <summary>
        /// Gets the set of user IDs that are relevant for profile-role consistency validation based on the current changes in the context.
        /// </summary>
        /// <returns>A set of relevant user IDs.</returns>
        private HashSet<Guid> GetRelevantProfileRoleUserIds()
        {
            HashSet<Guid> relevantUserIds = new();

            foreach (EntityEntry<User> userEntry in this.ChangeTracker.Entries<User>())
            {
                if (userEntry.State is EntityState.Added or EntityState.Modified)
                {
                    _ = relevantUserIds.Add(userEntry.Entity.Id);
                }
            }

            foreach (EntityEntry<ClientProfile> clientEntry in this.ChangeTracker.Entries<ClientProfile>())
            {
                if (clientEntry.State is not EntityState.Deleted)
                {
                    _ = relevantUserIds.Add(clientEntry.Entity.UserId);
                }
            }

            foreach (EntityEntry<StylistProfile> stylistEntry in this.ChangeTracker.Entries<StylistProfile>())
            {
                if (stylistEntry.State is not EntityState.Deleted)
                {
                    _ = relevantUserIds.Add(stylistEntry.Entity.UserId);
                }
            }

            return relevantUserIds;
        }

        /// <summary>
        /// Applies profile-role consistency rules based on the current changes in the context.
        /// </summary>
        /// <param name="rolesByUserId">A dictionary mapping user IDs to their roles.</param>
        /// <param name="clientProfileUsers">A set of user IDs that have client profiles.</param>
        /// <param name="stylistProfileUsers">A set of user IDs that have stylist profiles.</param>
        private void ApplyProfileRoleConsistencyRules(
            Dictionary<Guid, UserRole> rolesByUserId,
            HashSet<Guid> clientProfileUsers,
            HashSet<Guid> stylistProfileUsers)
        {
            foreach (EntityEntry<User> userEntry in this.ChangeTracker.Entries<User>())
            {
                if (userEntry.State is EntityState.Added or EntityState.Modified)
                {
                    rolesByUserId[userEntry.Entity.Id] = userEntry.Entity.Role;
                }
            }

            foreach (EntityEntry<ClientProfile> clientEntry in this.ChangeTracker.Entries<ClientProfile>())
            {
                if (clientEntry.State is EntityState.Deleted)
                {
                    continue;
                }

                if (rolesByUserId.TryGetValue(clientEntry.Entity.UserId, out UserRole role) && role != UserRole.Client)
                {
                    throw new DbUpdateException($"The Client Profile {clientEntry.Entity.Id} requires a User with Role = Client.");
                }
            }

            foreach (EntityEntry<StylistProfile> stylistEntry in this.ChangeTracker.Entries<StylistProfile>())
            {
                if (stylistEntry.State is EntityState.Deleted)
                {
                    continue;
                }

                if (rolesByUserId.TryGetValue(stylistEntry.Entity.UserId, out UserRole role) && role != UserRole.Stylist)
                {
                    throw new DbUpdateException($"The Stylist Profile {stylistEntry.Entity.Id} requires a User with Role = Stylist.");
                }
            }

            foreach (KeyValuePair<Guid, UserRole> userRole in rolesByUserId)
            {
                bool hasClientProfile = clientProfileUsers.Contains(userRole.Key) || this.ChangeTracker.Entries<ClientProfile>().Any(entry => entry.Entity.UserId == userRole.Key && entry.State is not EntityState.Deleted);
                bool hasStylistProfile = stylistProfileUsers.Contains(userRole.Key) || this.ChangeTracker.Entries<StylistProfile>().Any(entry => entry.Entity.UserId == userRole.Key && entry.State is not EntityState.Deleted);

                if (userRole.Value == UserRole.Client && hasStylistProfile)
                {
                    throw new DbUpdateException($"User {userRole.Key} cannot be a Client and also have a Stylist Profile.");
                }

                if (userRole.Value == UserRole.Stylist && hasClientProfile)
                {
                    throw new DbUpdateException($"User {userRole.Key} cannot be a Stylist and also have a Client Profile.");
                }

                if (userRole.Value == UserRole.Admin && (hasClientProfile || hasStylistProfile))
                {
                    throw new DbUpdateException($"User {userRole.Key} cannot be an Admin and also have a Client or Stylist profile.");
                }
            }
        }
    }
}
