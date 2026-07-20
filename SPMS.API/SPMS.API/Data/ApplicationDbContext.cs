using Microsoft.EntityFrameworkCore;
using SPM.API.Models;

namespace SPM.API.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        }

        public DbSet<Role> Roles { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<UserRole> UserRoles { get; set; }
        public DbSet<TaskStatus> TaskStatuses { get; set; }
        public DbSet<ProjectTaskPriority> TaskPriorities { get; set; }
        public DbSet<ProjectMaster> Projects { get; set; }
        public DbSet<ProjectAllocation> ProjectAllocations { get; set; }
        public DbSet<SPM.API.Models.ProjectTask> Tasks { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // User → UserType
            modelBuilder.Entity<User>()
                .HasOne(u => u.UserType)
                .WithMany(ut => ut.Users)
                .HasForeignKey(u => u.UserTypeID);

            // UserRole
            modelBuilder.Entity<UserRole>()
                .HasOne(ur => ur.Role)
                .WithMany(r => r.UserRoles)
                .HasForeignKey(ur => ur.RoleID);

            modelBuilder.Entity<UserRole>()
                .HasOne(ur => ur.User)
                .WithMany(u => u.UserRoles)
                .HasForeignKey(ur => ur.UserID);

            // ProjectAllocation → Student
            modelBuilder.Entity<ProjectAllocation>()
                .HasOne(pa => pa.Student)
                .WithMany(u => u.StudentProjects)
                .HasForeignKey(pa => pa.StudentID)
                .OnDelete(DeleteBehavior.Restrict);

            // ProjectAllocation → Faculty
            modelBuilder.Entity<ProjectAllocation>()
                .HasOne(pa => pa.Faculty)
                .WithMany(u => u.FacultyProjects)
                .HasForeignKey(pa => pa.FacultyID)
                .OnDelete(DeleteBehavior.Restrict);

            // ProjectAllocation → Project
            modelBuilder.Entity<ProjectAllocation>()
                .HasOne(pa => pa.Project)
                .WithMany(p => p.ProjectAllocations)
                .HasForeignKey(pa => pa.ProjectID);

            // Task → ProjectAllocation
            modelBuilder.Entity<SPM.API.Models.ProjectTask>()
                .HasOne(t => t.ProjectAllocation)
                .WithMany(pa => pa.Tasks)
                .HasForeignKey(t => t.ProjectAllocationID);

            // Task → Status
            modelBuilder.Entity<SPM.API.Models.ProjectTask>()
                .HasOne(t => t.TaskStatus)
                .WithMany(ts => ts.Tasks)
                .HasForeignKey(t => t.TaskStatusID);

            // Task → Priority
            modelBuilder.Entity<SPM.API.Models.ProjectTask>()
                .HasOne(t => t.TaskPriority)
                .WithMany(tp => tp.Tasks)
                .HasForeignKey(t => t.TaskPriorityID);
        }
    }
}