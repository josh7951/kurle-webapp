namespace Backend.Tests;

using Backend.Application.Interfaces;
using Backend.Application.Services;
using Backend.Domain.Entities;
using Backend.Domain.Enums;
using Backend.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

public class EmailVerificationTests
{
    [Fact]
    public async Task CreateUser_ShouldLeaveAccountUnverified_AndIssueASingleToken()
    {
        using AppDbContext db = CreateContext();
        RecordingEmailSender sender = new();
        UserService service = new(db, new FakePasswordHasher(), sender);

        User user = await service.CreateUserAsync("new@example.com", "password123");

        Assert.Null(user.EmailVerifiedAt);
        Assert.Single(sender.SentTokens);

        UserSecurityToken token = await db.UserSecurityTokens.SingleAsync();
        Assert.Equal(SecurityTokenPurpose.EmailVerification, token.Purpose);
        Assert.Null(token.ConsumedAt);

        // The raw token must never reach the database.
        Assert.DoesNotContain(sender.SentTokens[0], token.TokenHash, StringComparison.Ordinal);
    }

    [Fact]
    public async Task VerifyEmail_ShouldMarkAccountVerified_WhenTokenIsValid()
    {
        using AppDbContext db = CreateContext();
        RecordingEmailSender sender = new();
        UserService service = new(db, new FakePasswordHasher(), sender);

        User user = await service.CreateUserAsync("verify@example.com", "password123");

        bool verified = await service.VerifyEmailAsync(sender.SentTokens[0]);

        Assert.True(verified);
        Assert.NotNull(user.EmailVerifiedAt);
        Assert.NotNull((await db.UserSecurityTokens.SingleAsync()).ConsumedAt);
    }

    [Fact]
    public async Task VerifyEmail_ShouldRejectToken_WhenAlreadyConsumed()
    {
        using AppDbContext db = CreateContext();
        RecordingEmailSender sender = new();
        UserService service = new(db, new FakePasswordHasher(), sender);

        _ = await service.CreateUserAsync("replay@example.com", "password123");
        string rawToken = sender.SentTokens[0];

        Assert.True(await service.VerifyEmailAsync(rawToken));
        Assert.False(await service.VerifyEmailAsync(rawToken));
    }

    [Fact]
    public async Task VerifyEmail_ShouldRejectToken_WhenExpired()
    {
        using AppDbContext db = CreateContext();
        RecordingEmailSender sender = new();
        UserService service = new(db, new FakePasswordHasher(), sender);

        User user = await service.CreateUserAsync("expired@example.com", "password123");

        UserSecurityToken token = await db.UserSecurityTokens.SingleAsync();
        token.ExpiresAt = DateTime.UtcNow.AddMinutes(-1);
        _ = await db.SaveChangesAsync();

        Assert.False(await service.VerifyEmailAsync(sender.SentTokens[0]));
        Assert.Null(user.EmailVerifiedAt);
    }

    [Fact]
    public async Task VerifyEmail_ShouldRejectUnknownToken()
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender());

        Assert.False(await service.VerifyEmailAsync("not-a-real-token"));
    }

    [Fact]
    public async Task ResendVerification_ShouldInvalidateThePreviousToken()
    {
        using AppDbContext db = CreateContext();
        RecordingEmailSender sender = new();
        UserService service = new(db, new FakePasswordHasher(), sender);

        _ = await service.CreateUserAsync("resend@example.com", "password123");
        string firstToken = sender.SentTokens[0];

        await service.ResendEmailVerificationAsync("resend@example.com");
        string secondToken = sender.SentTokens[1];

        Assert.NotEqual(firstToken, secondToken);
        Assert.False(await service.VerifyEmailAsync(firstToken));
        Assert.True(await service.VerifyEmailAsync(secondToken));
    }

    [Fact]
    public async Task ResendVerification_ShouldBeSilent_ForUnknownOrVerifiedAddresses()
    {
        using AppDbContext db = CreateContext();
        RecordingEmailSender sender = new();
        UserService service = new(db, new FakePasswordHasher(), sender);

        // An unknown address must behave identically to a known one from the caller's perspective.
        await service.ResendEmailVerificationAsync("nobody@example.com");
        Assert.Empty(sender.SentTokens);

        _ = await service.CreateUserAsync("done@example.com", "password123");
        Assert.True(await service.VerifyEmailAsync(sender.SentTokens[0]));

        await service.ResendEmailVerificationAsync("done@example.com");
        Assert.Single(sender.SentTokens);
    }

    [Fact]
    public async Task ResendVerification_ShouldMatchEmailCaseInsensitively()
    {
        using AppDbContext db = CreateContext();
        RecordingEmailSender sender = new();
        UserService service = new(db, new FakePasswordHasher(), sender);

        _ = await service.CreateUserAsync("Casing@Example.com", "password123");

        await service.ResendEmailVerificationAsync("casing@example.COM");

        Assert.Equal(2, sender.SentTokens.Count);
    }

    private static AppDbContext CreateContext()
    {
        DbContextOptions<AppDbContext> options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    private sealed class RecordingEmailSender : IEmailSender
    {
        public List<string> SentTokens { get; } = [];

        public Task SendEmailVerificationAsync(string email, string token, CancellationToken cancellationToken)
        {
            this.SentTokens.Add(token);
            return Task.CompletedTask;
        }
    }

    private sealed class FakePasswordHasher : IPasswordHasher
    {
        public string Hash(string password) => $"hashed:{password}";

        public bool Verify(string password, string hash) => hash == $"hashed:{password}";
    }
}
