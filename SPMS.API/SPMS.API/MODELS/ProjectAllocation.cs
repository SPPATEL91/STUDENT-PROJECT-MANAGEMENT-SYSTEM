using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SPM.API.Models
{
    [Table("SPM_ProjectAllocation")]
    public class ProjectAllocation
    {
        [Key]
        public int ProjectAllocationID { get; set; }

        [Required]
        public int ProjectID { get; set; }

        [Required]
        public int StudentID { get; set; }

        [Required]
        public int FacultyID { get; set; }

        [Required]
        public DateTime AssignedDate { get; set; }

        [Required]
        public DateTime ProjectStartDate { get; set; }

        [Required]
        public DateTime ProjectEndDate { get; set; }

        public int TotalTasksGiven { get; set; }

        public int TotalCompletedTasks { get; set; }

        public decimal ProgressPercentage { get; set; }

        [StringLength(1)]
        public string? OverAllGrade { get; set; }

        [ForeignKey("ProjectID")]
        public ProjectMaster? Project { get; set; }

        [ForeignKey("StudentID")]
        public User? Student { get; set; }

        [ForeignKey("FacultyID")]
        public User? Faculty { get; set; }

        public ICollection<ProjectTask>? Tasks { get; set; }
    }
}