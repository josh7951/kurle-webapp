namespace Backend.Tests;

using Backend.Application.DTOs;
using Backend.Application.Exceptions;
using Backend.Application.Interfaces;
using Backend.Application.Services;
using Backend.Domain.Entities;
using Backend.Domain.Enums;
using Backend.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;

public class EmailVerificationTests
{
    [Fact]
    public async Task CreateUser_ShouldLeaveAccountUnverified_AndIssueASingleToken()
    {
        using AppDbContext db = CreateContext();
        RecordingEmailSender sender = new();
        UserService service = new(db, new FakePasswordHasher(), sender, NullLogger<UserService>.Instance);

        User user = await service.CreateClientAsync(NewClient("new@example.com"));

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
        UserService service = new(db, new FakePasswordHasher(), sender, NullLogger<UserService>.Instance);

        User user = await service.CreateClientAsync(NewClient("verify@example.com"));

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
        UserService service = new(db, new FakePasswordHasher(), sender, NullLogger<UserService>.Instance);

        _ = await service.CreateClientAsync(NewClient("replay@example.com"));
        string rawToken = sender.SentTokens[0];

        Assert.True(await service.VerifyEmailAsync(rawToken));
        Assert.False(await service.VerifyEmailAsync(rawToken));
    }

    [Fact]
    public async Task VerifyEmail_ShouldRejectToken_WhenExpired()
    {
        using AppDbContext db = CreateContext();
        RecordingEmailSender sender = new();
        UserService service = new(db, new FakePasswordHasher(), sender, NullLogger<UserService>.Instance);

        User user = await service.CreateClientAsync(NewClient("expired@example.com"));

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
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        Assert.False(await service.VerifyEmailAsync("not-a-real-token"));
    }

    [Fact]
    public async Task ResendVerification_ShouldInvalidateThePreviousToken()
    {
        using AppDbContext db = CreateContext();
        RecordingEmailSender sender = new();
        UserService service = new(db, new FakePasswordHasher(), sender, NullLogger<UserService>.Instance);

        _ = await service.CreateClientAsync(NewClient("resend@example.com"));
        string firstToken = sender.SentTokens[0];
        await BackdateOutstandingTokenAsync(db);

        await service.ResendEmailVerificationAsync("resend@example.com");
        string secondToken = sender.SentTokens[1];

        Assert.NotEqual(firstToken, secondToken);
        Assert.False(await service.VerifyEmailAsync(firstToken));
        Assert.True(await service.VerifyEmailAsync(secondToken));
    }

    [Fact]
    public async Task ResendVerification_ShouldNotIssueANewToken_WithinCooldown()
    {
        using AppDbContext db = CreateContext();
        RecordingEmailSender sender = new();
        UserService service = new(db, new FakePasswordHasher(), sender, NullLogger<UserService>.Instance);

        _ = await service.CreateClientAsync(NewClient("cooldown@example.com"));
        string firstToken = sender.SentTokens[0];

        // No backdating: still inside the cooldown window from registration's own token issuance.
        await service.ResendEmailVerificationAsync("cooldown@example.com");

        Assert.Single(sender.SentTokens);
        Assert.True(await service.VerifyEmailAsync(firstToken));
    }

    [Fact]
    public async Task ResendVerification_ShouldBeSilent_ForUnknownOrVerifiedAddresses()
    {
        using AppDbContext db = CreateContext();
        RecordingEmailSender sender = new();
        UserService service = new(db, new FakePasswordHasher(), sender, NullLogger<UserService>.Instance);

        // An unknown address must behave identically to a known one from the caller's perspective.
        await service.ResendEmailVerificationAsync("nobody@example.com");
        Assert.Empty(sender.SentTokens);

        _ = await service.CreateClientAsync(NewClient("done@example.com"));
        Assert.True(await service.VerifyEmailAsync(sender.SentTokens[0]));

        await service.ResendEmailVerificationAsync("done@example.com");
        Assert.Single(sender.SentTokens);
    }

    [Fact]
    public async Task ResendVerification_ShouldMatchEmailCaseInsensitively()
    {
        using AppDbContext db = CreateContext();
        RecordingEmailSender sender = new();
        UserService service = new(db, new FakePasswordHasher(), sender, NullLogger<UserService>.Instance);

        _ = await service.CreateClientAsync(NewClient("Casing@Example.com"));
        await BackdateOutstandingTokenAsync(db);

        await service.ResendEmailVerificationAsync("casing@example.COM");

        Assert.Equal(2, sender.SentTokens.Count);
    }

    [Fact]
    public async Task CreateClient_ShouldCreateProfileInTheSameTransaction()
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        User user = await service.CreateClientAsync(NewClient("profile@example.com"));

        ClientProfile profile = await db.ClientProfiles.SingleAsync();
        Assert.Equal(user.Id, profile.UserId);
        Assert.Equal("Test C.", profile.DisplayName);
        Assert.Equal("5551234567", profile.PhoneNumber);
        Assert.Equal("12345", profile.ZipCode);
        Assert.Equal(UserRole.Client, user.Role);
        Assert.NotNull(user.TermsAcceptedAt);
    }

    [Fact]
    public async Task CreateClient_ShouldRejectApplicantsUnderEighteen()
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        DateOnly seventeenToday = DateOnly.FromDateTime(DateTime.UtcNow).AddYears(-17);

        _ = await Assert.ThrowsAsync<InvalidOperationException>(
            () => service.CreateClientAsync(NewClient("minor@example.com", seventeenToday)));

        Assert.Empty(db.Users);
        Assert.Empty(db.ClientProfiles);
    }

    [Fact]
    public async Task CreateClient_ShouldAcceptApplicantOnTheirEighteenthBirthday()
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        DateOnly eighteenToday = DateOnly.FromDateTime(DateTime.UtcNow).AddYears(-18);

        User user = await service.CreateClientAsync(NewClient("birthday@example.com", eighteenToday));

        Assert.Equal(eighteenToday, user.DateOfBirth);
    }

    [Fact]
    public async Task CreateClient_ShouldRejectDuplicateEmail_CaseInsensitively()
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        _ = await service.CreateClientAsync(NewClient("duplicate@example.com"));

        _ = await Assert.ThrowsAsync<DuplicateEmailException>(
            () => service.CreateClientAsync(NewClient("Duplicate@Example.com")));

        Assert.Single(db.Users);
    }

    [Theory]
    [InlineData("   ")]
    [InlineData("")]
    public async Task CreateClient_ShouldRejectWhitespaceOnlyFullName(string blankFullName)
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        ClientRegisterDto dto = NewClient("blank-fullname@example.com");
        dto.FullName = blankFullName;

        _ = await Assert.ThrowsAsync<InvalidOperationException>(() => service.CreateClientAsync(dto));

        Assert.Empty(db.Users);
    }

    [Theory]
    [InlineData("   ")]
    [InlineData("")]
    public async Task CreateClient_ShouldRejectWhitespaceOnlyDisplayName(string blankDisplayName)
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        ClientRegisterDto dto = NewClient("blank-displayname@example.com");
        dto.DisplayName = blankDisplayName;

        _ = await Assert.ThrowsAsync<InvalidOperationException>(() => service.CreateClientAsync(dto));

        Assert.Empty(db.Users);
    }

    private static AppDbContext CreateContext()
    {
        DbContextOptions<AppDbContext> options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    // Simulates the resend cooldown having already elapsed, without making the test sleep in real time.
    private static async Task BackdateOutstandingTokenAsync(AppDbContext db)
    {
        UserSecurityToken token = await db.UserSecurityTokens.SingleAsync();
        token.CreatedAt = DateTime.UtcNow.AddMinutes(-5);
        _ = await db.SaveChangesAsync();
    }

    private static ClientRegisterDto NewClient(string email, DateOnly? dateOfBirth = null) => new()
    {
        Email = email,
        Password = "Passw0rd!23",
        FullName = "Test Client",
        DisplayName = "Test C.",
        DateOfBirth = dateOfBirth ?? new DateOnly(1995, 6, 15),
        AcceptedTerms = true,
        PhoneNumber = "5551234567",
        ZipCode = "12345",
    };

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
