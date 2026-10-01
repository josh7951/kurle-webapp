//-----------------------------------------------------------------------
// <copyright file="VerifiedEmailRequirement.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.API.Authorization
{
    using Microsoft.AspNetCore.Authorization;

    /// <summary>
    /// Requires that the signed-in account is active and has confirmed its email address.
    /// </summary>
    public sealed class VerifiedEmailRequirement : IAuthorizationRequirement
    {
    }
}
