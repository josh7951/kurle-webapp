//-----------------------------------------------------------------------
// <copyright file="Program.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

WebApplicationBuilder builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.AddControllers();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowLocalhostFrontend", policy =>
    {
        _ = policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod()

              // Required for the session cookie once the SPA calls the API directly instead of through the Vite proxy.
              .AllowCredentials();
    });
});

builder.Services.AddDbContextPool<Backend.Infrastructure.Persistence.AppDbContext>(options =>
    Microsoft.EntityFrameworkCore.NpgsqlDbContextOptionsBuilderExtensions.UseNpgsql(
        options,
        builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddSingleton<Backend.Application.Interfaces.IPasswordHasher, Backend.Infrastructure.Security.BCryptPasswordHasher>();

// LoggingEmailSender writes the raw verification token and address to logs, so it must never run outside Development.
_ = builder.Environment.IsDevelopment()
    ? builder.Services.AddScoped<Backend.Application.Interfaces.IEmailSender, Backend.Infrastructure.Email.LoggingEmailSender>()
    : throw new InvalidOperationException(
        "No production-safe IEmailSender is configured. LoggingEmailSender must not run outside Development; register a real email provider for this environment.");

builder.Services.AddScoped<Backend.Application.Services.UserService>();
builder.Services.AddScoped<Backend.Application.Services.AuthService>();

builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddScoped<Backend.API.Authentication.SessionRevalidator>();
builder.Services.AddScoped<Backend.API.Authentication.SessionCookieEvents>();

builder.Services
    .AddAuthentication(Microsoft.AspNetCore.Authentication.Cookies.CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.Name = "kurle.session";
        options.Cookie.HttpOnly = true;
        options.Cookie.SameSite = SameSiteMode.Lax;

        // Browsers drop a Secure cookie served over http, and the Vite dev proxy targets the plain-HTTP
        // endpoint, so requiring it in development would make every sign-in appear to succeed and then
        // immediately 401. Anywhere else the cookie must never travel unencrypted.
        options.Cookie.SecurePolicy = builder.Environment.IsDevelopment()
            ? CookieSecurePolicy.SameAsRequest
            : CookieSecurePolicy.Always;

        options.ExpireTimeSpan = TimeSpan.FromDays(7);
        options.SlidingExpiration = true;

        // Supersedes options.Events: setting EventsType makes the DI-resolved instance the only handler.
        options.EventsType = typeof(Backend.API.Authentication.SessionCookieEvents);
    });

_ = builder.Services.AddAuthorizationBuilder()
    .AddPolicy(
        Backend.API.Authorization.AuthorizationPolicies.VerifiedEmail,
        policy => policy
            .RequireAuthenticatedUser()
            .AddRequirements(new Backend.API.Authorization.VerifiedEmailRequirement()));

builder.Services.AddScoped<Microsoft.AspNetCore.Authorization.IAuthorizationHandler, Backend.API.Authorization.VerifiedEmailHandler>();

// Only explicitly configured reverse proxies may supply the client IP used for rate limiting.
ForwardedHeadersOptions forwardedHeadersOptions = new()
{
    ForwardedHeaders = Microsoft.AspNetCore.HttpOverrides.ForwardedHeaders.XForwardedFor
        | Microsoft.AspNetCore.HttpOverrides.ForwardedHeaders.XForwardedProto,
};

foreach (IConfigurationSection proxyConfiguration in builder.Configuration.GetSection("ReverseProxy:KnownProxies").GetChildren())
{
    if (System.Net.IPAddress.TryParse(proxyConfiguration.Value, out System.Net.IPAddress? proxyIpAddress))
    {
        forwardedHeadersOptions.KnownProxies.Add(proxyIpAddress);
    }
}

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = forwardedHeadersOptions.ForwardedHeaders;

    foreach (System.Net.IPAddress proxyIpAddress in forwardedHeadersOptions.KnownProxies)
    {
        options.KnownProxies.Add(proxyIpAddress);
    }
});

// Unauthenticated account endpoints are partitioned by the actual client IP.
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.OnRejected = (context, _) =>
    {
        if (context.Lease.TryGetMetadata(System.Threading.RateLimiting.MetadataName.RetryAfter, out TimeSpan retryAfter))
        {
            context.HttpContext.Response.Headers.RetryAfter = ((int)Math.Ceiling(retryAfter.TotalSeconds)).ToString(System.Globalization.CultureInfo.InvariantCulture);
        }

        return ValueTask.CompletedTask;
    };

    // Applies to every request, but only rate-limits requests routing matched to an endpoint carrying the
    // "AccountCreation" policy below, so a request must satisfy both to succeed. This shared, unpartitioned
    // bucket caps total account-creation volume even if a caller rotates IPs to dodge the per-IP policy.
    // Matching endpoint metadata instead of a path prefix covers every current and future registration role
    // while excluding unmatched paths such as /api/users/register/anything: those never reach the per-IP
    // policy, so counting them would let one caller drain the global permits and deny real signups.
    options.GlobalLimiter = System.Threading.RateLimiting.PartitionedRateLimiter.Create<HttpContext, string>(httpContext =>
    {
        Microsoft.AspNetCore.RateLimiting.EnableRateLimitingAttribute? rateLimitingMetadata =
            httpContext.GetEndpoint()?.Metadata.GetMetadata<Microsoft.AspNetCore.RateLimiting.EnableRateLimitingAttribute>();

        bool isAccountCreation = HttpMethods.IsPost(httpContext.Request.Method)
            && string.Equals(rateLimitingMetadata?.PolicyName, "AccountCreation", StringComparison.Ordinal);

        return isAccountCreation
            ? System.Threading.RateLimiting.RateLimitPartition.GetFixedWindowLimiter(
                "global-account-creation",
                _ => new System.Threading.RateLimiting.FixedWindowRateLimiterOptions
                {
                    PermitLimit = 100,
                    Window = TimeSpan.FromMinutes(1),
                    QueueLimit = 0,
                })
            : System.Threading.RateLimiting.RateLimitPartition.GetNoLimiter("bypass");
    });

    // Accommodates users on a shared network or mobile-network IP while limiting costly account creation.
    _ = options.AddPolicy("AccountCreation", httpContext =>
        System.Threading.RateLimiting.RateLimitPartition.GetTokenBucketLimiter(
            httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new System.Threading.RateLimiting.TokenBucketRateLimiterOptions
            {
                TokenLimit = 10,
                TokensPerPeriod = 10,
                ReplenishmentPeriod = TimeSpan.FromHours(1),
                AutoReplenishment = true,
                QueueLimit = 0,
            }));

    // This policy is intended for endpoints that send email verification codes, which are often rate-limited to prevent abuse.
    _ = options.AddPolicy("EmailToken", httpContext =>
        System.Threading.RateLimiting.RateLimitPartition.GetFixedWindowLimiter(
            httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new System.Threading.RateLimiting.FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
            }));

    // Caps password guessing while leaving room for a user genuinely mistyping their own password a few times.
    _ = options.AddPolicy("Login", httpContext =>
        System.Threading.RateLimiting.RateLimitPartition.GetFixedWindowLimiter(
            httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new System.Threading.RateLimiting.FixedWindowRateLimiterOptions
            {
                PermitLimit = 10,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
            }));
});

WebApplication app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    _ = app.MapOpenApi();
}

// Must run before UseHttpsRedirection: otherwise a TLS-terminating proxy's forwarded scheme is
// applied too late, and the app sees a plain-HTTP connection and redirects every request forever.
app.UseForwardedHeaders();

app.UseHttpsRedirection();

app.UseCors("AllowLocalhostFrontend");

// Must run before UseRateLimiter: the global limiter reads the matched endpoint's policy metadata,
// which is unavailable until routing has selected an endpoint.
app.UseRouting();

app.UseAuthentication();

app.UseAuthorization();

app.UseRateLimiter();

app.MapControllers();

app.Run();
