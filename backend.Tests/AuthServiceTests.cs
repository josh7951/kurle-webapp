namespace Backend.Tests;

using Backend.Application.Services;
using Backend.Domain.Entities;
using Backend.Domain.Enums;
using Backend.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

public class AuthServiceTests
{
    private const string CorrectPassword = "Passw0rd!23";

    [Fact]
    public async Task Authenticate_ShouldReturnUser_WhenCredentialsMatch()
    {
        using AppDbContext db = CreateContext();
        AuthService service = CreateService(db);
        User seeded = await SeedUserAsync(db, "signin@example.com");

        User? user = await service.AuthenticateAsync("signin@example.com", CorrectPassword);

        Assert.NotNull(user);
        Assert.Equal(seeded.Id, user.Id);
    }

    [Fact]
    public async Task Authenticate_ShouldReturnNull_WhenPasswordIsWrong()
    {
        using AppDbContext db = CreateContext();
        AuthService service = CreateService(db);
        _ = await SeedUserAsync(db, "wrongpass@example.com");

        Assert.Null(await service.AuthenticateAsync("wrongpass@example.com", "NotTheP4ssword!"));
    }

    [Fact]
    public async Task Authenticate_ShouldReturnNull_WhenEmailIsUnknown()
    {
        using AppDbContext db = CreateContext();
        AuthService service = CreateService(db);

        Assert.Null(await service.AuthenticateAsync("nobody@example.com", CorrectPassword));
    }

    [Fact]
    public async Task Authenticate_ShouldIgnoreEmailCasingAndSurroundingWhitespace()
    {
        using AppDbContext db = CreateContext();
        AuthService service = CreateService(db);
        _ = await SeedUserAsync(db, "Casing@Example.com");

        Assert.NotNull(await service.AuthenticateAsync("  CASING@EXAMPLE.COM  ", CorrectPassword));
    }

    [Fact]
    public async Task Authenticate_ShouldReturnNull_WhenAccountIsSuspended()
    {
        using AppDbContext db = CreateContext();
        AuthService service = CreateService(db);
        _ = await SeedUserAsync(db, "suspended@example.com", isActive: false);

        Assert.Null(await service.AuthenticateAsync("suspended@example.com", CorrectPassword));
    }

    [Fact]
    public async Task Authenticate_ShouldSucceed_WhenEmailIsUnverified()
    {
        using AppDbContext db = CreateContext();
        AuthService service = CreateService(db);
        _ = await SeedUserAsync(db, "unverified@example.com", isVerified: false);

        User? user = await service.AuthenticateAsync("unverified@example.com", CorrectPassword);

        // Verification gates privileged actions such as booking, not sign-in itself.
        Assert.NotNull(user);
        Assert.Null(user.EmailVerifiedAt);
    }

    [Fact]
    public async Task Authenticate_ShouldPreserveRole_SoCallersCanRouteByIt()
    {
        using AppDbContext db = CreateContext();
        AuthService service = CreateService(db);
        _ = await SeedUserAsync(db, "stylist@example.com", role: UserRole.Stylist);

        User? user = await service.AuthenticateAsync("stylist@example.com", CorrectPassword);

        Assert.NotNull(user);
        Assert.Equal(UserRole.Stylist, user.Role);
    }

    [Fact]
    public async Task FindActiveUser_ShouldReturnNull_WhenAccountWasSuspendedAfterSignIn()
    {
        using AppDbContext db = CreateContext();
        AuthService service = CreateService(db);
        User seeded = await SeedUserAsync(db, "revoked@example.com");

        Assert.NotNull(await service.FindActiveUserAsync(seeded.Id));

        seeded.IsActive = false;
        _ = await db.SaveChangesAsync();

        Assert.Null(await service.FindActiveUserAsync(seeded.Id));
    }

    private static AppDbContext CreateContext()
    {
        DbContextOptions<AppDbContext> options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    private static AuthService CreateService(AppDbContext db) => new(db, new FakePasswordHasher());

    private static async Task<User> SeedUserAsync(
        AppDbContext db,
        string email,
        UserRole role = UserRole.Client,
        bool isActive = true,
        bool isVerified = true)
    {
        User user = new()
        {
            Email = email,
            NormalizedEmail = email.ToUpperInvariant(),
            PasswordHash = new FakePasswordHasher().Hash(CorrectPassword),
            FullName = "Test User",
            DateOfBirth = new DateOnly(1995, 6, 15),
            Role = role,
            IsActive = isActive,
            TermsAcceptedAt = DateTime.UtcNow,
            EmailVerifiedAt = isVerified ? DateTime.UtcNow : null,
        };

        _ = await db.Users.AddAsync(user);
        _ = await db.SaveChangesAsync();

        return user;
    }

    private sealed class FakePasswordHasher : Backend.Application.Interfaces.IPasswordHasher
    {
        public string Hash(string password) => $"hashed:{password}";

        public bool Verify(string password, string hash) => hash == $"hashed:{password}";
    }
}
