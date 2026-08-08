//-----------------------------------------------------------------------
// <copyright file="UserRole.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Domain.Enums
{
    /// <summary>
    /// Represents the role of a user in the application.
    /// </summary>
    public enum UserRole
    {
        /// <summary>
        /// Represents a customer role in the application.
        /// i.e. a user who books appointments with providers.
        /// </summary>
        Customer,

        /// <summary>
        /// Represents a provider role in the application.
        /// e.g. Barber, Hair Stylist, etc.
        /// This role is for users who provide services to customers.
        /// </summary>
        Provider,

        /// <summary>
        /// Represents an admin role in the application.
        /// This role is for users who manage the application and have elevated privileges.
        /// </summary>
        Admin,
    }
}
