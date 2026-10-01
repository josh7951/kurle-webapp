//-----------------------------------------------------------------------
// <copyright file="UserSessionExtensions.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.API.Authentication
{
    using System.Security.Claims;
    using Backend.Domain.Entities;
    using Microsoft.AspNetCore.Authentication;
    using Microsoft.AspNetCore.Authentication.Cookies;

    /// <summary>
    /// Issues the session cookie, shared by the sign-in and registration endpoints so both produce identical sessions.
    /// </summary>
    public static class UserSessionExtensions
    {
        /// <summary>
        /// Signs the given user in for the current request.
        /// </summary>
        /// <param name="httpContext">The current request context.</param>
        /// <param name="user">The user to establish a session for.</param>
        /// <returns>A task that completes once the cookie has been written to the response.</returns>
        /// <remarks>
        /// Verification status is deliberately not a claim: claims are frozen into the cookie, so a user who
        /// verified mid-session would keep appearing unverified. The current-session endpoint re-reads it instead.
        /// </remarks>
        public static Task SignInUserAsync(this HttpContext httpContext, User user)
        {
            ArgumentNullException.ThrowIfNull(httpContext);
            ArgumentNullException.ThrowIfNull(user);

            Claim[] claims =
            [
                new(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new(ClaimTypes.Name, user.FullName),
                new(ClaimTypes.Email, user.Email),
                new(ClaimTypes.Role, user.Role.ToString()),
            ];

            ClaimsIdentity identity = new(claims, CookieAuthenticationDefaults.AuthenticationScheme);

            return httpContext.SignInAsync(
                CookieAuthenticationDefaults.AuthenticationScheme,
                new ClaimsPrincipal(identity),
                new AuthenticationProperties { IsPersistent = true });
        }
    }
}
