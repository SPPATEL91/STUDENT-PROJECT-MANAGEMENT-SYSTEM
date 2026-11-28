using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentProjectManagementAPI.Models
{
    public class SPMTask
    {
        [Key]
        public int TaskID { get; set; }

        // FK -> ProjectAllocation
        [Required]
        [ForeignKey(nameof(ProjectAllocation))]
        public int ProjectAllocationID { get; set; }

        // FK -> TaskStatus
        [Required]
        [ForeignKey(nameof(TaskStatus))]
        public int TaskStatusID { get; set; }

        // FK -> TaskPriority
        [Required]
        [ForeignKey(nameof(TaskPriority))]
        public int TaskPriorityID { get; set; }

        [Required]
        [StringLength(200)]
        public string TaskTitle { get; set; } = string.Empty;

        public string? TaskDescription { get; set; }

        [Column(TypeName = "decimal(5,2)")]
        public decimal AssignedScore { get; set; }

        [Column(TypeName = "decimal(5,2)")]
        public decimal? EarnedScore { get; set; }

        [Column(TypeName = "decimal(5,2)")]
        public decimal ProgressPercentage { get; set; }

        [Required]
        public DateTime TaskAssignedDate { get; set; }

        public DateTime? TaskStartDate { get; set; }

        public DateTime? TaskDueDate { get; set; }

        public DateTime? TaskCompletedDate { get; set; }

        public DateTime? NextFollowUpDate { get; set; }

        [StringLength(500)]
        public string? FacultyRemarks { get; set; }

        [StringLength(500)]
        public string? StudentRemarks { get; set; }

        // Navigation Properties

        public ProjectAllocation? ProjectAllocation { get; set; }

        public SPMTaskStatus? TaskStatus { get; set; }

        public SPMTaskPriority? TaskPriority { get; set; }
    }
}