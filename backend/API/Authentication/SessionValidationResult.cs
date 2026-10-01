//-----------------------------------------------------------------------
// <copyright file="SessionValidationResult.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.API.Authentication
{
    /// <summary>
    /// Outcome of revalidating an existing session cookie against the account behind it.
    /// </summary>
    public enum SessionValidationResult
    {
        /// <summary>
        /// The session was checked recently enough to be trusted without querying the account.
        /// </summary>
        Unchanged,

        /// <summary>
        /// The account is still usable and the cookie should be reissued to restart the revalidation window.
        /// </summary>
        Refreshed,

        /// <summary>
        /// The account is gone or suspended, so the session must be rejected.
        /// </summary>
        Revoked,
    }
}
