//-----------------------------------------------------------------------
// <copyright file="SessionRevalidator.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.API.Authentication
{
    using System.Security.Claims;
    using Backend.Infrastructure.Persistence;
    using Microsoft.EntityFrameworkCore;

    /// <summary>
    /// Decides whether an existing session cookie still corresponds to a usable account.
    /// </summary>
    /// <remarks>
    /// A cookie proves only that the holder signed in at some point; nothing in it changes when an account is
    /// later deleted or suspended. Without a periodic recheck a revoked account keeps full access until its
    /// cookie expires, which for a seven-day sliding cookie can be indefinitely.
    /// </remarks>
    public sealed class SessionRevalidator
    {
        /// <summary>
        /// How long a session is trusted between account checks. Trades staleness against a database read on
        /// every request: a suspension takes effect within this window rather than instantly.
        /// </summary>
        public static readonly TimeSpan RevalidationInterval = TimeSpan.FromMinutes(30);

        private readonly AppDbContext db;
        private readonly TimeProvider timeProvider;

        /// <summary>
        /// Initializes a new instance of the <see cref="SessionRevalidator"/> class.
        /// </summary>
        /// <param name="db">The database context.</param>
        /// <param name="timeProvider">The clock used to age the session.</param>
        public SessionRevalidator(AppDbContext db, TimeProvider timeProvider)
        {
            this.db = db;
            this.timeProvider = timeProvider;
        }

        /// <summary>
        /// Evaluates a session cookie against the current state of its account.
        /// </summary>
        /// <param name="principal">The principal carried by the cookie.</param>
        /// <param name="issuedUtc">When the cookie was issued, or <see langword="null"/> if unknown.</param>
        /// <param name="cancellationToken">The cancellation token.</param>
        /// <returns>What the caller should do with the session.</returns>
        public async Task<SessionValidationResult> EvaluateAsync(
            ClaimsPrincipal principal,
            DateTimeOffset? issuedUtc,
            CancellationToken cancellationToken = default)
        {
            ArgumentNullException.ThrowIfNull(principal);

            // An unknown issue time is treated as due rather than fresh, so a malformed ticket cannot skip the check.
            if (issuedUtc is not null && this.timeProvider.GetUtcNow() - issuedUtc.Value < RevalidationInterval)
            {
                return SessionValidationResult.Unchanged;
            }

            if (!Guid.TryParse(principal.FindFirstValue(ClaimTypes.NameIdentifier), out Guid userId))
            {
                return SessionValidationResult.Revoked;
            }

            bool isUsable = await this.db.Users
                .AsNoTracking()
                .AnyAsync(user => user.Id == userId && user.IsActive, cancellationToken)
                .ConfigureAwait(false);

            return isUsable ? SessionValidationResult.Refreshed : SessionValidationResult.Revoked;
        }
    }
}
