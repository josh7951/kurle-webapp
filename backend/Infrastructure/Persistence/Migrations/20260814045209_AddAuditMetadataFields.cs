using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Backend.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddAuditMetadataFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "IsActive",
                table: "Users",
                type: "boolean",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<Guid>(
                name: "UpdatedByUserId",
                table: "Users",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsActive",
                table: "StylistServices",
                type: "boolean",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<Guid>(
                name: "UpdatedByUserId",
                table: "StylistServices",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsActive",
                table: "StylistProfiles",
                type: "boolean",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<Guid>(
                name: "UpdatedByUserId",
                table: "StylistProfiles",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "UpdatedByUserId",
                table: "ServiceCatalog",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsActive",
                table: "ClientProfiles",
                type: "boolean",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<Guid>(
                name: "UpdatedByUserId",
                table: "ClientProfiles",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Users_UpdatedByUserId",
                table: "Users",
                column: "UpdatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_StylistServices_UpdatedByUserId",
                table: "StylistServices",
                column: "UpdatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_StylistProfiles_UpdatedByUserId",
                table: "StylistProfiles",
                column: "UpdatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_ServiceCatalog_UpdatedByUserId",
                table: "ServiceCatalog",
                column: "UpdatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_ClientProfiles_UpdatedByUserId",
                table: "ClientProfiles",
                column: "UpdatedByUserId");

            migrationBuilder.AddForeignKey(
                name: "FK_ClientProfiles_Users_UpdatedByUserId",
                table: "ClientProfiles",
                column: "UpdatedByUserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ServiceCatalog_Users_UpdatedByUserId",
                table: "ServiceCatalog",
                column: "UpdatedByUserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_StylistProfiles_Users_UpdatedByUserId",
                table: "StylistProfiles",
                column: "UpdatedByUserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_StylistServices_Users_UpdatedByUserId",
                table: "StylistServices",
                column: "UpdatedByUserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Users_Users_UpdatedByUserId",
                table: "Users",
                column: "UpdatedByUserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ClientProfiles_Users_UpdatedByUserId",
                table: "ClientProfiles");

            migrationBuilder.DropForeignKey(
                name: "FK_ServiceCatalog_Users_UpdatedByUserId",
                table: "ServiceCatalog");

            migrationBuilder.DropForeignKey(
                name: "FK_StylistProfiles_Users_UpdatedByUserId",
                table: "StylistProfiles");

            migrationBuilder.DropForeignKey(
                name: "FK_StylistServices_Users_UpdatedByUserId",
                table: "StylistServices");

            migrationBuilder.DropForeignKey(
                name: "FK_Users_Users_UpdatedByUserId",
                table: "Users");

            migrationBuilder.DropIndex(
                name: "IX_Users_UpdatedByUserId",
                table: "Users");

            migrationBuilder.DropIndex(
                name: "IX_StylistServices_UpdatedByUserId",
                table: "StylistServices");

            migrationBuilder.DropIndex(
                name: "IX_StylistProfiles_UpdatedByUserId",
                table: "StylistProfiles");

            migrationBuilder.DropIndex(
                name: "IX_ServiceCatalog_UpdatedByUserId",
                table: "ServiceCatalog");

            migrationBuilder.DropIndex(
                name: "IX_ClientProfiles_UpdatedByUserId",
                table: "ClientProfiles");

            migrationBuilder.DropColumn(
                name: "IsActive",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "UpdatedByUserId",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "IsActive",
                table: "StylistServices");

            migrationBuilder.DropColumn(
                name: "UpdatedByUserId",
                table: "StylistServices");

            migrationBuilder.DropColumn(
                name: "IsActive",
                table: "StylistProfiles");

            migrationBuilder.DropColumn(
                name: "UpdatedByUserId",
                table: "StylistProfiles");

            migrationBuilder.DropColumn(
                name: "UpdatedByUserId",
                table: "ServiceCatalog");

            migrationBuilder.DropColumn(
                name: "IsActive",
                table: "ClientProfiles");

            migrationBuilder.DropColumn(
                name: "UpdatedByUserId",
                table: "ClientProfiles");
        }
    }
}
