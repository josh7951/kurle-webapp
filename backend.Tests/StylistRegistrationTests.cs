namespace Backend.Tests;

using System.ComponentModel.DataAnnotations;
using Backend.Application.DTOs;
using Backend.Application.Exceptions;
using Backend.Application.Interfaces;
using Backend.Application.Services;
using Backend.Domain.Constants;
using Backend.Domain.Entities;
using Backend.Domain.Enums;
using Backend.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;

public class StylistRegistrationTests
{
    [Fact]
    public async Task CreateStylist_ShouldCreateProfileInTheSameTransaction()
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        User user = await service.CreateStylistAsync(NewStylist("profile@example.com"));

        StylistProfile profile = await db.StylistProfiles.SingleAsync();
        Assert.Equal(user.Id, profile.UserId);
        Assert.Equal("Kurle Salon", profile.BusinessName);
        Assert.Equal("5551234567", profile.PhoneNumber);
        Assert.Equal("1234 Kurle St, Ste 100", profile.StreetAddress);
        Assert.Equal("Sacramento", profile.City);
        Assert.Equal("CA", profile.State);
        Assert.Equal("12345", profile.ZipCode);
        Assert.Equal(UserRole.Stylist, user.Role);
        Assert.NotNull(user.TermsAcceptedAt);
    }

    [Fact]
    public async Task CreateStylist_ShouldFallBackToBusinessNameForDisplayName()
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        _ = await service.CreateStylistAsync(NewStylist("display@example.com"));

        StylistProfile profile = await db.StylistProfiles.SingleAsync();
        Assert.Equal(profile.BusinessName, profile.DisplayName);
    }

    // Registration copies BusinessName into the narrower DisplayName column, so the accepted
    // business name must never exceed the display-name limit.
    [Fact]
    public void StylistRegisterDto_ShouldCapBusinessNameToTheDisplayNameColumn()
    {
        StringLengthAttribute limit = typeof(StylistRegisterDto)
            .GetProperty(nameof(StylistRegisterDto.BusinessName))!
            .GetCustomAttributes(typeof(StringLengthAttribute), inherit: false)
            .Cast<StringLengthAttribute>()
            .Single();

        Assert.True(limit.MaximumLength <= ProfileConstraints.DisplayNameMaxLength);
    }

    [Fact]
    public async Task CreateStylist_ShouldLeaveAccountUnverified_AndIssueASingleToken()
    {
        using AppDbContext db = CreateContext();
        RecordingEmailSender sender = new();
        UserService service = new(db, new FakePasswordHasher(), sender, NullLogger<UserService>.Instance);

        User user = await service.CreateStylistAsync(NewStylist("unverified@example.com"));

        Assert.Null(user.EmailVerifiedAt);
        Assert.Single(sender.SentTokens);

        UserSecurityToken token = await db.UserSecurityTokens.SingleAsync();
        Assert.Equal(SecurityTokenPurpose.EmailVerification, token.Purpose);
        Assert.Null(token.ConsumedAt);
        Assert.True(await service.VerifyEmailAsync(sender.SentTokens[0]));
    }

    [Fact]
    public async Task CreateStylist_ShouldTrimUserSuppliedText()
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        StylistRegisterDto dto = NewStylist("  padded@example.com  ");
        dto.FullName = "  Jane Doe  ";
        dto.BusinessName = "  Kurle Salon  ";
        dto.BusinessAddress = "  1234 Kurle St, Ste 100  ";
        dto.BusinessCity = "  Sacramento  ";
        dto.BusinessZipCode = "  12345  ";

        User user = await service.CreateStylistAsync(dto);

        Assert.Equal("padded@example.com", user.Email);
        Assert.Equal("Jane Doe", user.FullName);

        StylistProfile profile = await db.StylistProfiles.SingleAsync();
        Assert.Equal("Kurle Salon", profile.BusinessName);
        Assert.Equal("1234 Kurle St, Ste 100", profile.StreetAddress);
        Assert.Equal("Sacramento", profile.City);
        Assert.Equal("12345", profile.ZipCode);
    }

    [Theory]
    [InlineData("ca")]
    [InlineData(" ca ")]
    [InlineData("Ca")]
    public async Task CreateStylist_ShouldStoreStateAsAnUppercaseCode(string suppliedState)
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        StylistRegisterDto dto = NewStylist($"state-{suppliedState.Trim().ToUpperInvariant()}@example.com");
        dto.BusinessState = suppliedState;

        _ = await service.CreateStylistAsync(dto);

        StylistProfile profile = await db.StylistProfiles.SingleAsync();
        Assert.Equal("CA", profile.State);
    }

    [Theory]
    [InlineData("   ")]
    [InlineData("")]
    public async Task CreateStylist_ShouldRejectWhitespaceOnlyBusinessCity(string blankCity)
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        StylistRegisterDto dto = NewStylist("blank-city@example.com");
        dto.BusinessCity = blankCity;

        _ = await Assert.ThrowsAsync<InvalidOperationException>(() => service.CreateStylistAsync(dto));

        Assert.Empty(db.Users);
    }

    [Fact]
    public async Task CreateStylist_ShouldRejectApplicantsUnderEighteen()
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        DateOnly seventeenToday = DateOnly.FromDateTime(DateTime.UtcNow).AddYears(-17);

        _ = await Assert.ThrowsAsync<InvalidOperationException>(
            () => service.CreateStylistAsync(NewStylist("minor@example.com", seventeenToday)));

        Assert.Empty(db.Users);
        Assert.Empty(db.StylistProfiles);
    }

    [Fact]
    public async Task CreateStylist_ShouldRejectDuplicateEmail_CaseInsensitively()
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        _ = await service.CreateStylistAsync(NewStylist("duplicate@example.com"));

        _ = await Assert.ThrowsAsync<DuplicateEmailException>(
            () => service.CreateStylistAsync(NewStylist("Duplicate@Example.com")));

        Assert.Single(db.Users);
    }

    [Fact]
    public async Task CreateStylist_ShouldRejectEmailAlreadyUsedByAClient()
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        _ = await service.CreateClientAsync(new ClientRegisterDto
        {
            Email = "shared@example.com",
            Password = "Passw0rd!23",
            FullName = "Test Client",
            DisplayName = "Test C.",
            DateOfBirth = new DateOnly(1995, 6, 15),
            AcceptedTerms = true,
            PhoneNumber = "5551234567",
            ZipCode = "12345",
        });

        _ = await Assert.ThrowsAsync<DuplicateEmailException>(
            () => service.CreateStylistAsync(NewStylist("shared@example.com")));

        Assert.Single(db.Users);
        Assert.Empty(db.StylistProfiles);
    }

    [Theory]
    [InlineData("   ")]
    [InlineData("")]
    public async Task CreateStylist_ShouldRejectWhitespaceOnlyBusinessName(string blankBusinessName)
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        StylistRegisterDto dto = NewStylist("blank-business@example.com");
        dto.BusinessName = blankBusinessName;

        _ = await Assert.ThrowsAsync<InvalidOperationException>(() => service.CreateStylistAsync(dto));

        Assert.Empty(db.Users);
    }

    [Theory]
    [InlineData("   ")]
    [InlineData("")]
    public async Task CreateStylist_ShouldRejectWhitespaceOnlyBusinessAddress(string blankAddress)
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        StylistRegisterDto dto = NewStylist("blank-address@example.com");
        dto.BusinessAddress = blankAddress;

        _ = await Assert.ThrowsAsync<InvalidOperationException>(() => service.CreateStylistAsync(dto));

        Assert.Empty(db.Users);
    }

    [Theory]
    [InlineData("   ")]
    [InlineData("")]
    public async Task CreateStylist_ShouldRejectWhitespaceOnlyFullName(string blankFullName)
    {
        using AppDbContext db = CreateContext();
        UserService service = new(db, new FakePasswordHasher(), new RecordingEmailSender(), NullLogger<UserService>.Instance);

        StylistRegisterDto dto = NewStylist("blank-fullname@example.com");
        dto.FullName = blankFullName;

        _ = await Assert.ThrowsAsync<InvalidOperationException>(() => service.CreateStylistAsync(dto));

        Assert.Empty(db.Users);
    }

    private static AppDbContext CreateContext()
    {
        DbContextOptions<AppDbContext> options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    private static StylistRegisterDto NewStylist(string email, DateOnly? dateOfBirth = null) => new()
    {
        Email = email,
        Password = "Passw0rd!23",
        FullName = "Test Stylist",
        DateOfBirth = dateOfBirth ?? new DateOnly(1995, 6, 15),
        AcceptedTerms = true,
        BusinessName = "Kurle Salon",
        BusinessPhoneNumber = "5551234567",
        BusinessAddress = "1234 Kurle St, Ste 100",
        BusinessCity = "Sacramento",
        BusinessState = "CA",
        BusinessZipCode = "12345",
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
