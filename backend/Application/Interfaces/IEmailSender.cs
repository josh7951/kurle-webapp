//-----------------------------------------------------------------------
// <copyright file="IEmailSender.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Application.Interfaces
{
    /// <summary>
    /// Sends transactional email on behalf of the application.
    /// </summary>
    public interface IEmailSender
    {
        /// <summary>
        /// Sends the email verification link to a newly registered or unverified address.
        /// </summary>
        /// <param name="email">The destination email address.</param>
        /// <param name="token">The raw verification token to embed in the link.</param>
        /// <param name="cancellationToken">The cancellation token.</param>
        /// <returns>A task representing the asynchronous send operation.</returns>
        Task SendEmailVerificationAsync(string email, string token, CancellationToken cancellationToken);
    }
}
