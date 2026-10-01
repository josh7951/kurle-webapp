//-----------------------------------------------------------------------
// <copyright file="AuthorizationPolicies.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.API.Authorization
{
    /// <summary>
    /// Names of the authorization policies configured at startup.
    /// </summary>
    public static class AuthorizationPolicies
    {
        /// <summary>
        /// Requires an active account whose email address has been confirmed.
        /// </summary>
        /// <remarks>
        /// Apply to any endpoint that must not run for an unverified account, such as booking. Signing in
        /// does not require verification, so this policy is the only thing standing between a freshly
        /// registered account and a privileged action.
        /// </remarks>
        public const string VerifiedEmail = "VerifiedEmail";
    }
}
