//-----------------------------------------------------------------------
// <copyright file="TagKind.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Domain.Enums
{
    /// <summary>
    /// Represents the category of a <see cref="Backend.Domain.Entities.ServiceCatalog"/> entry.
    /// </summary>
    public enum TagKind
    {
        /// <summary>
        /// A specialty hair service or styling (e.g. box braids, silk press).
        /// </summary>
        Specialty,

        /// <summary>
        /// An amenity offered at the business (e.g. free wifi, kid-friendly).
        /// </summary>
        Amenity,

        /// <summary>
        /// A hair-care consideration (e.g. sensitive scalp, low-porosity).
        /// </summary>
        Care,
    }
}
