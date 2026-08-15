//-----------------------------------------------------------------------
// <copyright file="UserController.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

namespace Backend.API.Controllers
{
    using Backend.Application.DTOs;
    using Backend.Application.Services;
    using Backend.Domain.Entities;
    using Microsoft.AspNetCore.Mvc;
    using Microsoft.EntityFrameworkCore;

    /// <summary>
    /// Handles user registration endpoints.
    /// </summary>
    [ApiController]
    [Route("api/users")]
    public sealed class UserController : ControllerBase
    {
        private readonly UserService service;

        /// <summary>
        /// Initializes a new instance of the <see cref="UserController"/> class.
        /// </summary>
        /// <param name="service">The application service responsible for user operations.</param>
        public UserController(UserService service)
        {
            this.service = service;
        }

        /// <summary>
        /// Registers a new user account.
        /// </summary>
        /// <param name="dto">Registration payload containing email and password.</param>
        /// <returns>The created user.</returns>
        [HttpPost]
        public async Task<IActionResult> Register(UserRegisterDto dto)
        {
            ArgumentNullException.ThrowIfNull(dto);

            try
            {
                User user = await this.service.CreateUserAsync(dto.Email, dto.Password).ConfigureAwait(false);
                return this.Ok(UserResponseDto.FromEntity(user));
            }
            catch (InvalidOperationException ex)
            {
                return this.BadRequest(new { message = ex.Message });
            }
            catch (DbUpdateException)
            {
                // Guards against the race window between the existence check and insert.
                return this.Conflict(new { message = "Email is already registered." });
            }
#pragma warning disable CA1031 // API boundary: any unhandled failure must return 500 instead of leaking a stack trace.
            catch (Exception)
            {
                return this.StatusCode(StatusCodes.Status500InternalServerError, "An unexpected error occurred.");
            }
#pragma warning restore CA1031
        }
    }
}
