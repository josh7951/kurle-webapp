namespace Backend.Tests;

using System.Security.Claims;
using Backend.API.Authentication;
using Backend.Domain.Entities;
using Backend.Domain.Enums;
using Backend.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

public class SessionRevalidatorTests
{
    private static readonly DateTimeOffset Now = new(2026, 10, 1, 12, 0, 0, TimeSpan.Zero);

    [Fact]
    public async Task ShouldSkipTheAccountCheck_WhileTheSessionIsStillFresh()
    {
        using AppDbContext db = CreateContext();
        User user = await SeedUserAsync(db);

        // Suspended, but the cookie was issued moments ago, so the window has not elapsed yet.
        user.IsActive = false;
        _ = await db.SaveChangesAsync();

        SessionValidationResult result = await CreateRevalidator(db)
            .EvaluateAsync(PrincipalFor(user.Id), Now - TimeSpan.FromMinutes(5));

        Assert.Equal(SessionValidationResult.Unchanged, result);
    }

    [Fact]
    public async Task ShouldRefresh_WhenTheWindowElapsedAndTheAccountIsStillUsable()
    {
        using AppDbContext db = CreateContext();
        User user = await SeedUserAsync(db);

        SessionValidationResult result = await CreateRevalidator(db)
            .EvaluateAsync(PrincipalFor(user.Id), Now - TimeSpan.FromHours(2));

        Assert.Equal(SessionValidationResult.Refreshed, result);
    }

    [Fact]
    public async Task ShouldRevoke_WhenTheAccountWasSuspendedAfterSigningIn()
    {
        using AppDbContext db = CreateContext();
        User user = await SeedUserAsync(db);

        user.IsActive = false;
        _ = await db.SaveChangesAsync();

        SessionValidationResult result = await CreateRevalidator(db)
            .EvaluateAsync(PrincipalFor(user.Id), Now - TimeSpan.FromHours(2));

        Assert.Equal(SessionValidationResult.Revoked, result);
    }

    [Fact]
    public async Task ShouldRevoke_WhenTheAccountNoLongerExists()
    {
        using AppDbContext db = CreateContext();

        SessionValidationResult result = await CreateRevalidator(db)
            .EvaluateAsync(PrincipalFor(Guid.NewGuid()), Now - TimeSpan.FromHours(2));

        Assert.Equal(SessionValidationResult.Revoked, result);
    }

    [Fact]
    public async Task ShouldRevoke_WhenTheIssueTimeIsUnknown_RatherThanTrustTheTicket()
    {
        using AppDbContext db = CreateContext();

        SessionValidationResult result = await CreateRevalidator(db)
            .EvaluateAsync(PrincipalFor(Guid.NewGuid()), issuedUtc: null);

        Assert.Equal(SessionValidationResult.Revoked, result);
    }

    [Fact]
    public async Task ShouldRevoke_WhenTheIdentifierClaimIsUnusable()
    {
        using AppDbContext db = CreateContext();
        _ = await SeedUserAsync(db);

        SessionRevalidator revalidator = CreateRevalidator(db);
        DateTimeOffset stale = Now - TimeSpan.FromHours(2);

        Assert.Equal(
            SessionValidationResult.Revoked,
            await revalidator.EvaluateAsync(new ClaimsPrincipal(new ClaimsIdentity()), stale));

        ClaimsPrincipal malformed = new(
            new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, "not-a-guid")], "Test"));

        Assert.Equal(SessionValidationResult.Revoked, await revalidator.EvaluateAsync(malformed, stale));
    }

    [Fact]
    public async Task ShouldCheckTheAccount_ExactlyWhenTheIntervalHasElapsed()
    {
        using AppDbContext db = CreateContext();
        User user = await SeedUserAsync(db);
        SessionRevalidator revalidator = CreateRevalidator(db);

        DateTimeOffset justInsideWindow = Now - SessionRevalidator.RevalidationInterval + TimeSpan.FromSeconds(1);
        DateTimeOffset atWindowEdge = Now - SessionRevalidator.RevalidationInterval;

        Assert.Equal(
            SessionValidationResult.Unchanged,
            await revalidator.EvaluateAsync(PrincipalFor(user.Id), justInsideWindow));

        Assert.Equal(
            SessionValidationResult.Refreshed,
            await revalidator.EvaluateAsync(PrincipalFor(user.Id), atWindowEdge));
    }

    private static SessionRevalidator CreateRevalidator(AppDbContext db) => new(db, new FixedTimeProvider(Now));

    private static ClaimsPrincipal PrincipalFor(Guid userId) => new(
        new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, userId.ToString())], "Test"));

    private static AppDbContext CreateContext()
    {
        DbContextOptions<AppDbContext> options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    private static async Task<User> SeedUserAsync(AppDbContext db)
    {
        User user = new()
        {
            Email = "user@example.com",
            NormalizedEmail = "USER@EXAMPLE.COM",
            PasswordHash = "hashed:Passw0rd!23",
            FullName = "Test User",
            DateOfBirth = new DateOnly(1995, 6, 15),
            Role = UserRole.Client,
            TermsAcceptedAt = DateTime.UtcNow,
            EmailVerifiedAt = DateTime.UtcNow,
        };

        _ = await db.Users.AddAsync(user);
        _ = await db.SaveChangesAsync();

        return user;
    }

    private sealed class FixedTimeProvider : TimeProvider
    {
        private readonly DateTimeOffset now;

        public FixedTimeProvider(DateTimeOffset now) => this.now = now;

        public override DateTimeOffset GetUtcNow() => this.now;
    }
}
