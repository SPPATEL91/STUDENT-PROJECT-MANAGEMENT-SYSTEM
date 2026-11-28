using System.ComponentModel.DataAnnotations;

namespace StudentProjectManagementAPI.DTOs
{
    public class TaskStatusCreateDto
    {
        [Required(ErrorMessage = "Task status name is required")]
        [StringLength(20, ErrorMessage = "Task status name cannot exceed 20 characters")]
        public string TaskStatusName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Task status CSS class is required")]
        [StringLength(100, ErrorMessage = "Task status CSS class cannot exceed 100 characters")]
        public string TaskStatusCssClass { get; set; } = string.Empty;
    }

    public class TaskStatusUpdateDto
    {
        [Required(ErrorMessage = "Task status name is required")]
        [StringLength(20, ErrorMessage = "Task status name cannot exceed 20 characters")]
        public string TaskStatusName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Task status CSS class is required")]
        [StringLength(100, ErrorMessage = "Task status CSS class cannot exceed 100 characters")]
        public string TaskStatusCssClass { get; set; } = string.Empty;
    }

    public class TaskStatusResponseDto
    {
        public int TaskStatusID { get; set; }
        public string TaskStatusName { get; set; } = string.Empty;
        public string TaskStatusCssClass { get; set; } = string.Empty;
    }
}
