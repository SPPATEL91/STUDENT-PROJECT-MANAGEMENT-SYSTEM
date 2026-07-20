using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SPM.API.Models
{
    [Table("SPM_Task")]
    public class ProjectTask
    {
        [Key]
        public int TaskID { get; set; }

        [Required]
        public int ProjectAllocationID { get; set; }

        [Required]
        [StringLength(200)]
        public string TaskTitle { get; set; }

        public string? TaskDescription { get; set; }

        [Required]
        public int TaskStatusID { get; set; }

        [Required]
        public int TaskPriorityID { get; set; }

        public decimal AssignedScore { get; set; }

        public decimal? EarnedScore { get; set; }

        public decimal ProgressPercentage { get; set; }

        public DateTime TaskAssignedDate { get; set; }

        public DateTime? TaskStartDate { get; set; }

        public DateTime? TaskDueDate { get; set; }

        public DateTime? TaskCompletedDate { get; set; }

        public DateTime? NextFollowUpDate { get; set; }

        [StringLength(500)]
        public string? FacultyRemarks { get; set; }

        [StringLength(500)]
        public string? StudentRemarks { get; set; }

        [ForeignKey("ProjectAllocationID")]
        public ProjectAllocation? ProjectAllocation { get; set; }

        [ForeignKey("TaskStatusID")]
        public ProjectTaskStatus? TaskStatus { get; set; }

        [ForeignKey("TaskPriorityID")]
        public ProjectTaskPriority? TaskPriority { get; set; }
    }
}