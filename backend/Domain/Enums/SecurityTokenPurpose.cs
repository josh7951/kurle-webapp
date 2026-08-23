//-----------------------------------------------------------------------
// <copyright file="SecurityTokenPurpose.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Domain.Enums
{
    /// <summary>
    /// Represents the flow a <see cref="Entities.UserSecurityToken"/> was issued for.
    /// </summary>
    public enum SecurityTokenPurpose
    {
        /// <summary>
        /// Confirms that the user controls the email address on their account.
        /// </summary>
        EmailVerification,

        /// <summary>
        /// Authorizes a single password reset without knowledge of the current password.
        /// </summary>
        PasswordReset,
    }
}
