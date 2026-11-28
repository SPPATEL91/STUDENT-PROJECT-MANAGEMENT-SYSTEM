using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentProjectManagementAPI.Models
{
    public class ProjectAllocation
    {
        [Key]
        public int ProjectAllocationID { get; set; }

        // FK -> ProjectMaster
        [Required]
        [ForeignKey(nameof(ProjectMaster))]
        public int ProjectID { get; set; }

        // FK -> User (Student)
        [Required]
        [ForeignKey(nameof(Student))]
        public int StudentID { get; set; }

        // FK -> User (Faculty)
        [Required]
        [ForeignKey(nameof(Faculty))]
        public int FacultyID { get; set; }

        [Required]
        public DateTime AssignedDate { get; set; }

        [Required]
        public DateTime ProjectStartDate { get; set; }

        [Required]
        public DateTime ProjectEndDate { get; set; }

        [Required]
        public int TotalTasksGiven { get; set; }

        [Required]
        public int TotalCompletedTasks { get; set; }

        [Required]
        [Column(TypeName = "decimal(5,2)")]
        public decimal ProgressPercentage { get; set; }

        [StringLength(1)]
        public string? OverAllGrade { get; set; }

        // Navigation Properties

        public ProjectMaster? ProjectMaster { get; set; }

        public User? Student { get; set; }

        public User? Faculty { get; set; }
    }
}