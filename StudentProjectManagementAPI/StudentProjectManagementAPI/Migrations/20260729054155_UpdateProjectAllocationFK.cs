using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StudentProjectManagementAPI.Migrations
{
    /// <inheritdoc />
    public partial class UpdateProjectAllocationFK : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "OverAllGrade",
                table: "ProjectAllocations",
                type: "nvarchar(1)",
                maxLength: 1,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_ProjectAllocations_FacultyID",
                table: "ProjectAllocations",
                column: "FacultyID");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectAllocations_ProjectID",
                table: "ProjectAllocations",
                column: "ProjectID");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectAllocations_StudentID",
                table: "ProjectAllocations",
                column: "StudentID");

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectAllocations_ProjectMasters_ProjectID",
                table: "ProjectAllocations",
                column: "ProjectID",
                principalTable: "ProjectMasters",
                principalColumn: "ProjectID");

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectAllocations_Users_FacultyID",
                table: "ProjectAllocations",
                column: "FacultyID",
                principalTable: "Users",
                principalColumn: "UserID");

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectAllocations_Users_StudentID",
                table: "ProjectAllocations",
                column: "StudentID",
                principalTable: "Users",
                principalColumn: "UserID");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ProjectAllocations_ProjectMasters_ProjectID",
                table: "ProjectAllocations");

            migrationBuilder.DropForeignKey(
                name: "FK_ProjectAllocations_Users_FacultyID",
                table: "ProjectAllocations");

            migrationBuilder.DropForeignKey(
                name: "FK_ProjectAllocations_Users_StudentID",
                table: "ProjectAllocations");

            migrationBuilder.DropIndex(
                name: "IX_ProjectAllocations_FacultyID",
                table: "ProjectAllocations");

            migrationBuilder.DropIndex(
                name: "IX_ProjectAllocations_ProjectID",
                table: "ProjectAllocations");

            migrationBuilder.DropIndex(
                name: "IX_ProjectAllocations_StudentID",
                table: "ProjectAllocations");

            migrationBuilder.AlterColumn<string>(
                name: "OverAllGrade",
                table: "ProjectAllocations",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(1)",
                oldMaxLength: 1,
                oldNullable: true);
        }
    }
}
