using System;
using System.ComponentModel.DataAnnotations;

namespace StudentProjectManagementAPI.DTOs
{
    public class TaskCreateDto
    {
        [Required(ErrorMessage = "ProjectAllocationID is required")]
        public int ProjectAllocationID { get; set; }

        [Required(ErrorMessage = "TaskStatusID is required")]
        public int TaskStatusID { get; set; }

        [Required(ErrorMessage = "TaskPriorityID is required")]
        public int TaskPriorityID { get; set; }

        [Required(ErrorMessage = "Task title is required")]
        [StringLength(200, ErrorMessage = "Task title cannot exceed 200 characters")]
        public string TaskTitle { get; set; } = string.Empty;

        public string? TaskDescription { get; set; }

        [Range(0, 100, ErrorMessage = "Assigned score must be between 0 and 100")]
        public decimal AssignedScore { get; set; }

        [Range(0, 100, ErrorMessage = "Earned score must be between 0 and 100")]
        public decimal? EarnedScore { get; set; }

        [Range(0, 100, ErrorMessage = "Progress percentage must be between 0 and 100")]
        public decimal ProgressPercentage { get; set; }

        [Required(ErrorMessage = "TaskAssignedDate is required")]
        public DateTime TaskAssignedDate { get; set; }

        public DateTime? TaskStartDate { get; set; }

        public DateTime? TaskDueDate { get; set; }

        public DateTime? TaskCompletedDate { get; set; }

        public DateTime? NextFollowUpDate { get; set; }

        [StringLength(500, ErrorMessage = "Faculty remarks cannot exceed 500 characters")]
        public string? FacultyRemarks { get; set; }

        [StringLength(500, ErrorMessage = "Student remarks cannot exceed 500 characters")]
        public string? StudentRemarks { get; set; }
    }

    public class TaskUpdateDto
    {
        [Required(ErrorMessage = "ProjectAllocationID is required")]
        public int ProjectAllocationID { get; set; }

        [Required(ErrorMessage = "TaskStatusID is required")]
        public int TaskStatusID { get; set; }

        [Required(ErrorMessage = "TaskPriorityID is required")]
        public int TaskPriorityID { get; set; }

        [Required(ErrorMessage = "Task title is required")]
        [StringLength(200, ErrorMessage = "Task title cannot exceed 200 characters")]
        public string TaskTitle { get; set; } = string.Empty;

        public string? TaskDescription { get; set; }

        [Range(0, 100, ErrorMessage = "Assigned score must be between 0 and 100")]
        public decimal AssignedScore { get; set; }

        [Range(0, 100, ErrorMessage = "Earned score must be between 0 and 100")]
        public decimal? EarnedScore { get; set; }

        [Range(0, 100, ErrorMessage = "Progress percentage must be between 0 and 100")]
        public decimal ProgressPercentage { get; set; }

        [Required(ErrorMessage = "TaskAssignedDate is required")]
        public DateTime TaskAssignedDate { get; set; }

        public DateTime? TaskStartDate { get; set; }

        public DateTime? TaskDueDate { get; set; }

        public DateTime? TaskCompletedDate { get; set; }

        public DateTime? NextFollowUpDate { get; set; }

        [StringLength(500, ErrorMessage = "Faculty remarks cannot exceed 500 characters")]
        public string? FacultyRemarks { get; set; }

        [StringLength(500, ErrorMessage = "Student remarks cannot exceed 500 characters")]
        public string? StudentRemarks { get; set; }
    }

    public class TaskResponseDto
    {
        public int TaskID { get; set; }
        public int ProjectAllocationID { get; set; }
        public string? ProjectTitle { get; set; }
        public string? StudentName { get; set; }
        public int TaskStatusID { get; set; }
        public string? TaskStatusName { get; set; }
        public int TaskPriorityID { get; set; }
        public string? TaskPriorityName { get; set; }
        public string TaskTitle { get; set; } = string.Empty;
        public string? TaskDescription { get; set; }
        public decimal AssignedScore { get; set; }
        public decimal? EarnedScore { get; set; }
        public decimal ProgressPercentage { get; set; }
        public DateTime TaskAssignedDate { get; set; }
        public DateTime? TaskStartDate { get; set; }
        public DateTime? TaskDueDate { get; set; }
        public DateTime? TaskCompletedDate { get; set; }
        public DateTime? NextFollowUpDate { get; set; }
        public string? FacultyRemarks { get; set; }
        public string? StudentRemarks { get; set; }
    }
}
