//-----------------------------------------------------------------------
// <copyright file="DuplicateEmailException.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Application.Exceptions;

/// <summary>
/// Thrown when a registration attempt uses an email address that is already registered,
/// whether caught by the existence pre-check or the database's uniqueness constraint.
/// </summary>
public sealed class DuplicateEmailException : Exception
{
    /// <summary>
    /// Initializes a new instance of the <see cref="DuplicateEmailException"/> class.
    /// </summary>
    public DuplicateEmailException()
        : base("Email is already registered.")
    {
    }

    /// <summary>
    /// Initializes a new instance of the <see cref="DuplicateEmailException"/> class.
    /// </summary>
    /// <param name="message">A message describing the conflict.</param>
    public DuplicateEmailException(string message)
        : base(message)
    {
    }

    /// <summary>
    /// Initializes a new instance of the <see cref="DuplicateEmailException"/> class.
    /// </summary>
    /// <param name="message">A message describing the conflict.</param>
    /// <param name="innerException">The exception that caused this one.</param>
    public DuplicateEmailException(string message, Exception innerException)
        : base(message, innerException)
    {
    }
}
