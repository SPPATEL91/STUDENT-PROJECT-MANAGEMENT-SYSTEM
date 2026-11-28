using Microsoft.EntityFrameworkCore;
using StudentProjectManagementAPI.Models;
namespace StudentProjectManagementAPI.Data
{
    public class AppDbContext:DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<Role> Roles { get; set; }

        public DbSet<UserType> UserTypes { get; set; }

        public DbSet<User> Users { get; set; }

        public DbSet<SPMTaskStatus> TaskStatuses { get; set; }

        public DbSet<SPMTaskPriority> TaskPriorities { get; set; }

        public DbSet<SPMTask> Tasks { get; set; }

        public DbSet<ProjectMaster> ProjectMasters { get; set; }

        public DbSet<UserRole> UserRoles { get; set; }

        public DbSet<ProjectAllocation> ProjectAllocations { get; set; }


        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // SPMTask Relationships
            modelBuilder.Entity<SPMTask>()
                .HasOne(t => t.ProjectAllocation)
                .WithMany()
                .HasForeignKey(t => t.ProjectAllocationID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<SPMTask>()
                .HasOne(t => t.TaskStatus)
                .WithMany()
                .HasForeignKey(t => t.TaskStatusID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<SPMTask>()
                .HasOne(t => t.TaskPriority)
                .WithMany()
                .HasForeignKey(t => t.TaskPriorityID)
                .OnDelete(DeleteBehavior.NoAction);

            // ProjectAllocation Relationships
            modelBuilder.Entity<ProjectAllocation>()
                .HasOne(p => p.ProjectMaster)
                .WithMany()
                .HasForeignKey(p => p.ProjectID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<ProjectAllocation>()
                .HasOne(p => p.Student)
                .WithMany()
                .HasForeignKey(p => p.StudentID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<ProjectAllocation>()
                .HasOne(p => p.Faculty)
                .WithMany()
                .HasForeignKey(p => p.FacultyID)
                .OnDelete(DeleteBehavior.NoAction);


            modelBuilder.Entity<UserRole>()
            .HasOne(ur => ur.Role)
            .WithMany()
            .HasForeignKey(ur => ur.RoleID)
            .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<UserRole>()
                .HasOne(ur => ur.User)
                .WithMany()
                .HasForeignKey(ur => ur.UserID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<User>()
            .HasOne(u => u.Role)
            .WithMany()
            .HasForeignKey(u => u.RoleID)
            .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<User>()
                .HasOne(u => u.UserType)
                .WithMany()
                .HasForeignKey(u => u.UserTypeID)
                .OnDelete(DeleteBehavior.NoAction);
        }
    }
}
