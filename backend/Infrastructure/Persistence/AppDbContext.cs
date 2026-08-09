//-----------------------------------------------------------------------
// <copyright file="AppDbContext.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Infrastructure.Persistence
{
    using Backend.Domain.Entities;
    using Microsoft.EntityFrameworkCore;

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
        /// Configures the EF Core model.
        /// </summary>
        /// <param name="modelBuilder">The model builder used to configure entities.</param>
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            ArgumentNullException.ThrowIfNull(modelBuilder);
            _ = modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

            base.OnModelCreating(modelBuilder);
        }
    }
}
