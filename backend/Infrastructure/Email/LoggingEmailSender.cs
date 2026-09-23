//-----------------------------------------------------------------------
// <copyright file="LoggingEmailSender.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.Infrastructure.Email
{
    using Backend.Application.Interfaces;
    using Microsoft.Extensions.Logging;

    /// <summary>
    /// Development stand-in for a real email provider that writes the verification link to the application log.
    /// </summary>
    public sealed partial class LoggingEmailSender : IEmailSender
    {
        private readonly ILogger<LoggingEmailSender> logger;

        /// <summary>
        /// Initializes a new instance of the <see cref="LoggingEmailSender"/> class.
        /// </summary>
        /// <param name="logger">The logger used to surface the verification link.</param>
        public LoggingEmailSender(ILogger<LoggingEmailSender> logger)
        {
            this.logger = logger;
        }

        /// <inheritdoc/>
        public Task SendEmailVerificationAsync(string email, string token, CancellationToken cancellationToken)
        {
            LogVerificationToken(this.logger, email, token);
            return Task.CompletedTask;
        }

        [LoggerMessage(
            EventId = 1000,
            Level = LogLevel.Warning,
            Message = "DEV ONLY - email verification token for {Email}: {Token}")]
        private static partial void LogVerificationToken(ILogger logger, string email, string token);
    }
}
