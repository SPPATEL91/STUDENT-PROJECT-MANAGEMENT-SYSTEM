using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StudentProjectManagementAPI.Migrations
{
    /// <inheritdoc />
    public partial class UpdateTaskRelationships : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "IX_Tasks_ProjectAllocationID",
                table: "Tasks",
                column: "ProjectAllocationID");

            migrationBuilder.CreateIndex(
                name: "IX_Tasks_TaskPriorityID",
                table: "Tasks",
                column: "TaskPriorityID");

            migrationBuilder.CreateIndex(
                name: "IX_Tasks_TaskStatusID",
                table: "Tasks",
                column: "TaskStatusID");

            migrationBuilder.AddForeignKey(
                name: "FK_Tasks_ProjectAllocations_ProjectAllocationID",
                table: "Tasks",
                column: "ProjectAllocationID",
                principalTable: "ProjectAllocations",
                principalColumn: "ProjectAllocationID");

            migrationBuilder.AddForeignKey(
                name: "FK_Tasks_TaskPriorities_TaskPriorityID",
                table: "Tasks",
                column: "TaskPriorityID",
                principalTable: "TaskPriorities",
                principalColumn: "TaskPriorityID");

            migrationBuilder.AddForeignKey(
                name: "FK_Tasks_TaskStatuses_TaskStatusID",
                table: "Tasks",
                column: "TaskStatusID",
                principalTable: "TaskStatuses",
                principalColumn: "TaskStatusID");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Tasks_ProjectAllocations_ProjectAllocationID",
                table: "Tasks");

            migrationBuilder.DropForeignKey(
                name: "FK_Tasks_TaskPriorities_TaskPriorityID",
                table: "Tasks");

            migrationBuilder.DropForeignKey(
                name: "FK_Tasks_TaskStatuses_TaskStatusID",
                table: "Tasks");

            migrationBuilder.DropIndex(
                name: "IX_Tasks_ProjectAllocationID",
                table: "Tasks");

            migrationBuilder.DropIndex(
                name: "IX_Tasks_TaskPriorityID",
                table: "Tasks");

            migrationBuilder.DropIndex(
                name: "IX_Tasks_TaskStatusID",
                table: "Tasks");
        }
    }
}
