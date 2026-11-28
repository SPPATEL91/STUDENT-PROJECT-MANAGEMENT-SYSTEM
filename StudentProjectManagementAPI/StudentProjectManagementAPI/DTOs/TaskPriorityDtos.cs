using System.ComponentModel.DataAnnotations;

namespace StudentProjectManagementAPI.DTOs
{
    public class TaskPriorityCreateDto
    {
        [Required(ErrorMessage = "Task priority name is required")]
        [StringLength(20, ErrorMessage = "Task priority name cannot exceed 20 characters")]
        public string TaskPriorityName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Task priority CSS class is required")]
        [StringLength(100, ErrorMessage = "Task priority CSS class cannot exceed 100 characters")]
        public string TaskPriorityCssClass { get; set; } = string.Empty;
    }

    public class TaskPriorityUpdateDto
    {
        [Required(ErrorMessage = "Task priority name is required")]
        [StringLength(20, ErrorMessage = "Task priority name cannot exceed 20 characters")]
        public string TaskPriorityName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Task priority CSS class is required")]
        [StringLength(100, ErrorMessage = "Task priority CSS class cannot exceed 100 characters")]
        public string TaskPriorityCssClass { get; set; } = string.Empty;
    }

    public class TaskPriorityResponseDto
    {
        public int TaskPriorityID { get; set; }
        public string TaskPriorityName { get; set; } = string.Empty;
        public string TaskPriorityCssClass { get; set; } = string.Empty;
    }
}
