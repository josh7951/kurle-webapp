//-----------------------------------------------------------------------
// <copyright file="VerifiedEmailHandler.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.API.Authorization
{
    using System.Security.Claims;
    using Backend.Infrastructure.Persistence;
    using Microsoft.AspNetCore.Authorization;
    using Microsoft.EntityFrameworkCore;

    /// <summary>
    /// Authorizes <see cref="VerifiedEmailRequirement"/> against the current state of the account.
    /// </summary>
    /// <remarks>
    /// Reads the database rather than a claim on purpose. Verification and suspension both happen after the
    /// cookie is issued, and a cookie's claims never change, so a claim-based check would authorize an
    /// account that was suspended, and deny one that verified, for the lifetime of the session.
    /// </remarks>
    public sealed class VerifiedEmailHandler : AuthorizationHandler<VerifiedEmailRequirement>
    {
        private readonly AppDbContext db;

        /// <summary>
        /// Initializes a new instance of the <see cref="VerifiedEmailHandler"/> class.
        /// </summary>
        /// <param name="db">The database context.</param>
        public VerifiedEmailHandler(AppDbContext db)
        {
            this.db = db;
        }

        /// <inheritdoc/>
        protected override async Task HandleRequirementAsync(AuthorizationHandlerContext context, VerifiedEmailRequirement requirement)
        {
            ArgumentNullException.ThrowIfNull(context);

            if (!Guid.TryParse(context.User.FindFirstValue(ClaimTypes.NameIdentifier), out Guid userId))
            {
                return;
            }

            bool isVerified = await this.db.Users
                .AsNoTracking()
                .Where(user => user.Id == userId && user.IsActive)
                .Select(user => user.EmailVerifiedAt != null)
                .FirstOrDefaultAsync()
                .ConfigureAwait(false);

            if (isVerified)
            {
                context.Succeed(requirement);
            }
        }
    }
}
