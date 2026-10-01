//-----------------------------------------------------------------------
// <copyright file="UserController.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.API.Controllers
{
    using Backend.API.Authentication;
    using Backend.Application.DTOs;
    using Backend.Application.Exceptions;
    using Backend.Application.Services;
    using Backend.Domain.Entities;
    using Microsoft.AspNetCore.Mvc;
    using Microsoft.AspNetCore.RateLimiting;
    using Microsoft.Extensions.Logging;

    /// <summary>
    /// Handles user registration endpoints.
    /// </summary>
    [ApiController]
    [Route("api/users")]
    public sealed partial class UserController : ControllerBase
    {
        private readonly UserService service;
        private readonly ILogger<UserController> logger;

        /// <summary>
        /// Initializes a new instance of the <see cref="UserController"/> class.
        /// </summary>
        /// <param name="service">The application service responsible for user operations.</param>
        /// <param name="logger">The logger used to record unexpected failures.</param>
        public UserController(UserService service, ILogger<UserController> logger)
        {
            this.service = service;
            this.logger = logger;
        }

        /// <summary>
        /// Registers a new client account.
        /// </summary>
        /// <param name="dto">Registration payload containing account and client profile fields.</param>
        /// <returns>The created user.</returns>
        [HttpPost("register/client")]
        [EnableRateLimiting("AccountCreation")]
        public async Task<IActionResult> RegisterClient(ClientRegisterDto dto)
        {
            ArgumentNullException.ThrowIfNull(dto);

            try
            {
                User user = await this.service.CreateClientAsync(dto, this.HttpContext.RequestAborted).ConfigureAwait(false);

                // Signed in immediately: an unverified account may use the app, and verification gates booking.
                await this.HttpContext.SignInUserAsync(user).ConfigureAwait(false);
                return this.Ok(UserResponseDto.FromEntity(user));
            }
            catch (DuplicateEmailException ex)
            {
                // Keyed to Email so ClientSignupFlowPage's phase-1 redirect (and the field's own
                // invalid state) fire the same way they do for automatic DataAnnotations failures.
                Dictionary<string, string[]> errors = new() { ["Email"] = [ex.Message] };
                return this.Conflict(new { message = ex.Message, errors });
            }
            catch (InvalidOperationException ex)
            {
                return this.BadRequest(new { message = ex.Message });
            }
#pragma warning disable CA1031 // API boundary: any unhandled failure must return 500 instead of leaking a stack trace.
            catch (Exception ex)
            {
                LogRegisterClientFailed(this.logger, ex);
                return this.StatusCode(StatusCodes.Status500InternalServerError, "An unexpected error occurred.");
            }
#pragma warning restore CA1031
        }

        /// <summary>
        /// Registers a new stylist account.
        /// </summary>
        /// <param name="dto">Registration payload containing account and stylist profile fields.</param>
        /// <returns>The created user.</returns>
        [HttpPost("register/stylist")]
        [EnableRateLimiting("AccountCreation")]
        public async Task<IActionResult> RegisterStylist(StylistRegisterDto dto)
        {
            ArgumentNullException.ThrowIfNull(dto);

            try
            {
                User user = await this.service.CreateStylistAsync(dto, this.HttpContext.RequestAborted).ConfigureAwait(false);

                // Signed in immediately: an unverified account may use the app, and verification gates booking.
                await this.HttpContext.SignInUserAsync(user).ConfigureAwait(false);
                return this.Ok(UserResponseDto.FromEntity(user));
            }
            catch (DuplicateEmailException ex)
            {
                // Keyed to Email so the signup page's phase-1 redirect (and the field's own invalid
                // state) fire the same way they do for automatic DataAnnotations failures.
                Dictionary<string, string[]> errors = new() { ["Email"] = [ex.Message] };
                return this.Conflict(new { message = ex.Message, errors });
            }
            catch (InvalidOperationException ex)
            {
                return this.BadRequest(new { message = ex.Message });
            }
#pragma warning disable CA1031 // API boundary: any unhandled failure must return 500 instead of leaking a stack trace.
            catch (Exception ex)
            {
                LogRegisterStylistFailed(this.logger, ex);
                return this.StatusCode(StatusCodes.Status500InternalServerError, "An unexpected error occurred.");
            }
#pragma warning restore CA1031
        }

        /// <summary>
        /// Redeems an email verification token.
        /// </summary>
        /// <param name="dto">Payload containing the raw token from the emailed link.</param>
        /// <returns>No content when the token was accepted; otherwise a bad request.</returns>
        [HttpPost("verify-email")]
        [EnableRateLimiting("EmailToken")]
        public async Task<IActionResult> VerifyEmail(VerifyEmailDto dto)
        {
            ArgumentNullException.ThrowIfNull(dto);

            try
            {
                bool verified = await this.service.VerifyEmailAsync(dto.Token, this.HttpContext.RequestAborted).ConfigureAwait(false);

                // A single generic message covers unknown, expired, and already-consumed tokens.
                return verified
                    ? this.NoContent()
                    : this.BadRequest(new { message = "The verification link is invalid or has expired." });
            }
#pragma warning disable CA1031 // API boundary: any unhandled failure must return 500 instead of leaking a stack trace.
            catch (Exception ex)
            {
                LogVerifyEmailFailed(this.logger, ex);
                return this.StatusCode(StatusCodes.Status500InternalServerError, "An unexpected error occurred.");
            }
#pragma warning restore CA1031
        }

        /// <summary>
        /// Requests a fresh email verification link.
        /// </summary>
        /// <param name="dto">Payload containing the email address to resend to.</param>
        /// <returns>An accepted response regardless of whether the address exists.</returns>
        [HttpPost("resend-verification")]
        [EnableRateLimiting("EmailToken")]
        public async Task<IActionResult> ResendVerification(ResendVerificationDto dto)
        {
            ArgumentNullException.ThrowIfNull(dto);

            try
            {
                await this.service.ResendEmailVerificationAsync(dto.Email, this.HttpContext.RequestAborted).ConfigureAwait(false);
            }
#pragma warning disable CA1031 // API boundary: any unhandled failure must return 500 instead of leaking a stack trace.
            catch (Exception ex)
            {
                LogResendVerificationFailed(this.logger, ex);
                return this.StatusCode(StatusCodes.Status500InternalServerError, "An unexpected error occurred.");
            }
#pragma warning restore CA1031

            // Always the same response shape so this endpoint cannot be used to enumerate accounts.
            return this.Accepted();
        }

        [LoggerMessage(EventId = 2000, Level = LogLevel.Error, Message = "Unexpected failure while registering a client account.")]
        private static partial void LogRegisterClientFailed(ILogger logger, Exception ex);

        [LoggerMessage(EventId = 2003, Level = LogLevel.Error, Message = "Unexpected failure while registering a stylist account.")]
        private static partial void LogRegisterStylistFailed(ILogger logger, Exception ex);

        [LoggerMessage(EventId = 2001, Level = LogLevel.Error, Message = "Unexpected failure while verifying an email token.")]
        private static partial void LogVerifyEmailFailed(ILogger logger, Exception ex);

        [LoggerMessage(EventId = 2002, Level = LogLevel.Error, Message = "Unexpected failure while resending an email verification token.")]
        private static partial void LogResendVerificationFailed(ILogger logger, Exception ex);
    }
}
