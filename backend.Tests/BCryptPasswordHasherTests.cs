namespace Backend.Tests;

using Backend.Infrastructure.Security;

public class BCryptPasswordHasherTests
{
    [Fact]
    public void Hash_ShouldProduceHash_DifferentFromPlainTextPassword()
    {
        BCryptPasswordHasher hasher = new();

        string hash = hasher.Hash("correct horse battery staple");

        Assert.NotEqual("correct horse battery staple", hash);
    }

    [Fact]
    public void Hash_ShouldProduceDifferentHashes_ForSamePasswordOnEachCall()
    {
        BCryptPasswordHasher hasher = new();

        string first = hasher.Hash("correct horse battery staple");
        string second = hasher.Hash("correct horse battery staple");

        Assert.NotEqual(first, second);
    }

    [Fact]
    public void Verify_ShouldReturnTrue_WhenPasswordMatchesHash()
    {
        BCryptPasswordHasher hasher = new();
        string hash = hasher.Hash("correct horse battery staple");

        bool result = hasher.Verify("correct horse battery staple", hash);

        Assert.True(result);
    }

    [Fact]
    public void Verify_ShouldReturnFalse_WhenPasswordDoesNotMatchHash()
    {
        BCryptPasswordHasher hasher = new();
        string hash = hasher.Hash("correct horse battery staple");

        bool result = hasher.Verify("wrong password", hash);

        Assert.False(result);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void Hash_ShouldThrow_WhenPasswordIsNullOrWhiteSpace(string? password)
    {
        BCryptPasswordHasher hasher = new();

        // Null throws ArgumentNullException, whitespace throws ArgumentException.
        _ = Assert.ThrowsAny<ArgumentException>(() => hasher.Hash(password!));
    }
}
