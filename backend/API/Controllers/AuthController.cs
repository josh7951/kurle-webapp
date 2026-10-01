//-----------------------------------------------------------------------
// <copyright file="AuthController.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.API.Controllers
{
    using System.Security.Claims;
    using Backend.API.Authentication;
    using Backend.Application.DTOs;
    using Backend.Application.Services;
    using Backend.Domain.Entities;
    using Microsoft.AspNetCore.Authentication;
    using Microsoft.AspNetCore.Authentication.Cookies;
    using Microsoft.AspNetCore.Authorization;
    using Microsoft.AspNetCore.Mvc;
    using Microsoft.AspNetCore.RateLimiting;
    using Microsoft.Extensions.Logging;

    /// <summary>
    /// Handles sign-in, sign-out, and current-session endpoints.
    /// </summary>
    [ApiController]
    [Route("api/auth")]
    public sealed partial class AuthController : ControllerBase
    {
        // One message for an unknown address, a wrong password, and a suspended account alike, so the endpoint
        // cannot be used to discover which emails are registered.
        private const string InvalidCredentialsMessage = "Email or password is incorrect.";

        private readonly AuthService service;
        private readonly ILogger<AuthController> logger;

        /// <summary>
        /// Initializes a new instance of the <see cref="AuthController"/> class.
        /// </summary>
        /// <param name="service">The application service responsible for credential verification.</param>
        /// <param name="logger">The logger used to record unexpected failures.</param>
        public AuthController(AuthService service, ILogger<AuthController> logger)
        {
            this.service = service;
            this.logger = logger;
        }

        /// <summary>
        /// Signs in to an existing account and issues the session cookie.
        /// </summary>
        /// <param name="dto">Payload containing the email address and password.</param>
        /// <returns>The signed-in user, or an unauthorized response when the credentials do not match.</returns>
        [HttpPost("login")]
        [AllowAnonymous]
        [EnableRateLimiting("Login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            ArgumentNullException.ThrowIfNull(dto);

            try
            {
                User? user = await this.service
                    .AuthenticateAsync(dto.Email, dto.Password, this.HttpContext.RequestAborted)
                    .ConfigureAwait(false);

                if (user is null)
                {
                    return this.Unauthorized(new { message = InvalidCredentialsMessage });
                }

                await this.HttpContext.SignInUserAsync(user).ConfigureAwait(false);
                return this.Ok(UserResponseDto.FromEntity(user));
            }
#pragma warning disable CA1031 // API boundary: any unhandled failure must return 500 instead of leaking a stack trace.
            catch (Exception ex)
            {
                LogLoginFailed(this.logger, ex);
                return this.StatusCode(StatusCodes.Status500InternalServerError, "An unexpected error occurred.");
            }
#pragma warning restore CA1031
        }

        /// <summary>
        /// Ends the current session.
        /// </summary>
        /// <returns>No content once the session cookie has been cleared.</returns>
        [HttpPost("logout")]
        [Authorize]
        public async Task<IActionResult> Logout()
        {
            await this.HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme).ConfigureAwait(false);
            return this.NoContent();
        }

        /// <summary>
        /// Returns the account behind the current session.
        /// </summary>
        /// <returns>The signed-in user, or an unauthorized response when the session no longer resolves to an active account.</returns>
        [HttpGet("me")]
        [Authorize]
        public async Task<IActionResult> Me()
        {
            try
            {
                User? user = await this.GetSessionUserAsync().ConfigureAwait(false);

                if (user is null)
                {
                    // The account was deleted or suspended after the cookie was issued; drop the stale session.
                    await this.HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme).ConfigureAwait(false);
                    return this.Unauthorized(new { message = "Your session is no longer valid." });
                }

                return this.Ok(UserResponseDto.FromEntity(user));
            }
#pragma warning disable CA1031 // API boundary: any unhandled failure must return 500 instead of leaking a stack trace.
            catch (Exception ex)
            {
                LogSessionLookupFailed(this.logger, ex);
                return this.StatusCode(StatusCodes.Status500InternalServerError, "An unexpected error occurred.");
            }
#pragma warning restore CA1031
        }

        [LoggerMessage(EventId = 2100, Level = LogLevel.Error, Message = "Unexpected failure while signing a user in.")]
        private static partial void LogLoginFailed(ILogger logger, Exception ex);

        [LoggerMessage(EventId = 2101, Level = LogLevel.Error, Message = "Unexpected failure while resolving the current session.")]
        private static partial void LogSessionLookupFailed(ILogger logger, Exception ex);

        private async Task<User?> GetSessionUserAsync()
        {
            string? userId = this.User.FindFirstValue(ClaimTypes.NameIdentifier);

            return Guid.TryParse(userId, out Guid parsedUserId)
                ? await this.service.FindActiveUserAsync(parsedUserId, this.HttpContext.RequestAborted).ConfigureAwait(false)
                : null;
        }
    }
}
