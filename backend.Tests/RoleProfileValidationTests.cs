namespace Backend.Tests;

using Backend.Domain.Entities;
using Backend.Domain.Enums;
using Backend.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

public class RoleProfileValidationTests
{
    [Fact]
    public void CustomerUser_ShouldAllowClientProfile_AndRejectStylistProfile_WhenSaved()
    {
        DbContextOptions<AppDbContext> options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        using AppDbContext db = new(options);

        User user = new()
        {
            Email = "customer@example.com",
            PasswordHash = "hash",
            Role = UserRole.Customer,
        };

        _ = db.Users.Add(user);
        _ = db.SaveChanges();

        ClientProfile clientProfile = new()
        {
            UserId = user.Id,
            DisplayName = "Customer Profile",
            PhoneNumber = "1234567890",
            ZipCode = "12345",
        };

        _ = db.ClientProfiles.Add(clientProfile);
        _ = db.SaveChanges();

        StylistProfile stylistProfile = new()
        {
            UserId = user.Id,
            DisplayName = "Wrong Profile",
            BusinessName = "Wrong Business",
            PhoneNumber = "0987654321",
            StreetAddress = "1 Main St",
            City = "Sample",
            State = "CA",
            ZipCode = "54321",
        };

        _ = db.StylistProfiles.Add(stylistProfile);

        Assert.Throws<DbUpdateException>(() => db.SaveChanges());
    }

    [Fact]
    public void ProviderUser_ShouldAllowStylistProfile_AndRejectClientProfile_WhenSaved()
    {
        DbContextOptions<AppDbContext> options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        using AppDbContext db = new(options);

        User user = new()
        {
            Email = "provider@example.com",
            PasswordHash = "hash",
            Role = UserRole.Provider,
        };

        _ = db.Users.Add(user);
        _ = db.SaveChanges();

        StylistProfile stylistProfile = new()
        {
            UserId = user.Id,
            DisplayName = "Provider Profile",
            BusinessName = "Good Cuts",
            PhoneNumber = "1234567890",
            StreetAddress = "1 Main St",
            City = "Sample",
            State = "CA",
            ZipCode = "54321",
        };

        _ = db.StylistProfiles.Add(stylistProfile);
        _ = db.SaveChanges();

        ClientProfile clientProfile = new()
        {
            UserId = user.Id,
            DisplayName = "Wrong Client",
            PhoneNumber = "0987654321",
            ZipCode = "12345",
        };

        _ = db.ClientProfiles.Add(clientProfile);

        Assert.Throws<DbUpdateException>(() => db.SaveChanges());
    }
}
