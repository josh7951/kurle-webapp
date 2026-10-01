//-----------------------------------------------------------------------
// <copyright file="SessionCookieEvents.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.API.Authentication
{
    using Microsoft.AspNetCore.Authentication;
    using Microsoft.AspNetCore.Authentication.Cookies;

    /// <summary>
    /// Cookie authentication behaviour for this API.
    /// </summary>
    public sealed class SessionCookieEvents : CookieAuthenticationEvents
    {
        private readonly SessionRevalidator revalidator;

        /// <summary>
        /// Initializes a new instance of the <see cref="SessionCookieEvents"/> class.
        /// </summary>
        /// <param name="revalidator">Checks whether a session still corresponds to a usable account.</param>
        public SessionCookieEvents(SessionRevalidator revalidator)
        {
            this.revalidator = revalidator;
        }

        /// <inheritdoc/>
        public override async Task ValidatePrincipal(CookieValidatePrincipalContext context)
        {
            ArgumentNullException.ThrowIfNull(context);

            // A ticket with no principal cannot identify an account. Rejecting beats letting the
            // revalidator throw, which would surface as a 500 on every request carrying the cookie.
            SessionValidationResult result = context.Principal is null
                ? SessionValidationResult.Revoked
                : await this.revalidator
                    .EvaluateAsync(context.Principal, context.Properties.IssuedUtc, context.HttpContext.RequestAborted)
                    .ConfigureAwait(false);

            switch (result)
            {
                case SessionValidationResult.Revoked:
                    context.RejectPrincipal();

                    // Also clears the cookie, so the browser stops replaying a session that will never be accepted.
                    await context.HttpContext
                        .SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme)
                        .ConfigureAwait(false);
                    break;

                case SessionValidationResult.Refreshed:
                    // Reissuing the cookie resets its issue time, which restarts the revalidation window.
                    context.ShouldRenew = true;
                    break;

                case SessionValidationResult.Unchanged:
                default:
                    break;
            }
        }

        /// <inheritdoc/>
        /// <remarks>
        /// Cookie auth defaults to redirecting browsers to an MVC login page, which a fetch() caller would see
        /// as a 200 carrying HTML. This API has no such page, so unauthenticated calls must fail as status codes.
        /// </remarks>
        public override Task RedirectToLogin(RedirectContext<CookieAuthenticationOptions> context)
        {
            ArgumentNullException.ThrowIfNull(context);

            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return Task.CompletedTask;
        }

        /// <inheritdoc/>
        public override Task RedirectToAccessDenied(RedirectContext<CookieAuthenticationOptions> context)
        {
            ArgumentNullException.ThrowIfNull(context);

            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            return Task.CompletedTask;
        }
    }
}
