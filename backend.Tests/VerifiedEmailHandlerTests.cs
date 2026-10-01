namespace Backend.Tests;

using System.Security.Claims;
using Backend.API.Authorization;
using Backend.Domain.Entities;
using Backend.Domain.Enums;
using Backend.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;

public class VerifiedEmailHandlerTests
{
    [Fact]
    public async Task ShouldAuthorize_WhenAccountIsActiveAndVerified()
    {
        using AppDbContext db = CreateContext();
        User user = await SeedUserAsync(db);

        Assert.True(await EvaluateAsync(db, PrincipalFor(user.Id)));
    }

    [Fact]
    public async Task ShouldDeny_WhenEmailIsNotVerified()
    {
        using AppDbContext db = CreateContext();
        User user = await SeedUserAsync(db, isVerified: false);

        // The account can sign in and browse; this is the gate that keeps it out of booking.
        Assert.False(await EvaluateAsync(db, PrincipalFor(user.Id)));
    }

    [Fact]
    public async Task ShouldDeny_WhenAccountWasSuspendedAfterTheCookieWasIssued()
    {
        using AppDbContext db = CreateContext();
        User user = await SeedUserAsync(db);

        user.IsActive = false;
        _ = await db.SaveChangesAsync();

        Assert.False(await EvaluateAsync(db, PrincipalFor(user.Id)));
    }

    [Fact]
    public async Task ShouldAuthorize_WhenVerificationHappensMidSession()
    {
        using AppDbContext db = CreateContext();
        User user = await SeedUserAsync(db, isVerified: false);
        ClaimsPrincipal principal = PrincipalFor(user.Id);

        Assert.False(await EvaluateAsync(db, principal));

        user.EmailVerifiedAt = DateTime.UtcNow;
        _ = await db.SaveChangesAsync();

        // Same unchanged cookie: the handler must read current state, not the claims it was issued with.
        Assert.True(await EvaluateAsync(db, principal));
    }

    [Fact]
    public async Task ShouldDeny_WhenTheAccountNoLongerExists()
    {
        using AppDbContext db = CreateContext();

        Assert.False(await EvaluateAsync(db, PrincipalFor(Guid.NewGuid())));
    }

    [Fact]
    public async Task ShouldDeny_WhenTheIdentifierClaimIsMissingOrUnparsable()
    {
        using AppDbContext db = CreateContext();
        _ = await SeedUserAsync(db);

        Assert.False(await EvaluateAsync(db, new ClaimsPrincipal(new ClaimsIdentity())));

        ClaimsPrincipal malformed = new(
            new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, "not-a-guid")], "Test"));

        Assert.False(await EvaluateAsync(db, malformed));
    }

    private static async Task<bool> EvaluateAsync(AppDbContext db, ClaimsPrincipal principal)
    {
        VerifiedEmailRequirement requirement = new();
        AuthorizationHandlerContext context = new([requirement], principal, resource: null);

        await new VerifiedEmailHandler(db).HandleAsync(context);

        return context.HasSucceeded;
    }

    private static ClaimsPrincipal PrincipalFor(Guid userId) => new(
        new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, userId.ToString())], "Test"));

    private static AppDbContext CreateContext()
    {
        DbContextOptions<AppDbContext> options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    private static async Task<User> SeedUserAsync(AppDbContext db, bool isVerified = true)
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
            EmailVerifiedAt = isVerified ? DateTime.UtcNow : null,
        };

        _ = await db.Users.AddAsync(user);
        _ = await db.SaveChangesAsync();

        return user;
    }
}
