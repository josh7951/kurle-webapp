using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Backend.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class MoveFavoritesToStylistProfileAndAddEmailVerification : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ClientFavoriteStylists_Users_StylistUserId",
                table: "ClientFavoriteStylists");

            migrationBuilder.RenameColumn(
                name: "StylistUserId",
                table: "ClientFavoriteStylists",
                newName: "StylistProfileId");

            migrationBuilder.RenameIndex(
                name: "IX_ClientFavoriteStylists_StylistUserId",
                table: "ClientFavoriteStylists",
                newName: "IX_ClientFavoriteStylists_StylistProfileId");

            migrationBuilder.AddColumn<DateTime>(
                name: "EmailVerifiedAt",
                table: "Users",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "UserSecurityTokens",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    Purpose = table.Column<string>(type: "text", nullable: false),
                    TokenHash = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    ExpiresAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    ConsumedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserSecurityTokens", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserSecurityTokens_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_UserSecurityTokens_TokenHash_Purpose",
                table: "UserSecurityTokens",
                columns: new[] { "TokenHash", "Purpose" });

            migrationBuilder.CreateIndex(
                name: "IX_UserSecurityTokens_UserId_Purpose",
                table: "UserSecurityTokens",
                columns: new[] { "UserId", "Purpose" });

            // The renamed column still holds User ids; translate them to the matching StylistProfile id.
            migrationBuilder.Sql(
                """
                UPDATE "ClientFavoriteStylists" AS cfs
                SET "StylistProfileId" = sp."Id"
                FROM "StylistProfiles" AS sp
                WHERE sp."UserId" = cfs."StylistProfileId";
                """);

            // Rows left over referenced a user with no stylist profile, which the new foreign key forbids.
            migrationBuilder.Sql(
                """
                DELETE FROM "ClientFavoriteStylists" AS cfs
                WHERE NOT EXISTS (
                    SELECT 1 FROM "StylistProfiles" AS sp WHERE sp."Id" = cfs."StylistProfileId"
                );
                """);

            migrationBuilder.AddForeignKey(
                name: "FK_ClientFavoriteStylists_StylistProfiles_StylistProfileId",
                table: "ClientFavoriteStylists",
                column: "StylistProfileId",
                principalTable: "StylistProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ClientFavoriteStylists_StylistProfiles_StylistProfileId",
                table: "ClientFavoriteStylists");

            migrationBuilder.DropTable(
                name: "UserSecurityTokens");

            migrationBuilder.DropColumn(
                name: "EmailVerifiedAt",
                table: "Users");

            migrationBuilder.RenameColumn(
                name: "StylistProfileId",
                table: "ClientFavoriteStylists",
                newName: "StylistUserId");

            migrationBuilder.RenameIndex(
                name: "IX_ClientFavoriteStylists_StylistProfileId",
                table: "ClientFavoriteStylists",
                newName: "IX_ClientFavoriteStylists_StylistUserId");

            // Translate stylist profile ids back to the owning user ids.
            migrationBuilder.Sql(
                """
                UPDATE "ClientFavoriteStylists" AS cfs
                SET "StylistUserId" = sp."UserId"
                FROM "StylistProfiles" AS sp
                WHERE sp."Id" = cfs."StylistUserId";
                """);

            migrationBuilder.AddForeignKey(
                name: "FK_ClientFavoriteStylists_Users_StylistUserId",
                table: "ClientFavoriteStylists",
                column: "StylistUserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
