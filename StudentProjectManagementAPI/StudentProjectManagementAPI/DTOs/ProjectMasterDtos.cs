using System.ComponentModel.DataAnnotations;

namespace StudentProjectManagementAPI.DTOs
{
    public class ProjectMasterCreateDto
    {
        [Required(ErrorMessage = "Project title is required")]
        [StringLength(200, ErrorMessage = "Project title cannot exceed 200 characters")]
        public string ProjectTitle { get; set; } = string.Empty;

        public string? Description { get; set; }
    }

    public class ProjectMasterUpdateDto
    {
        [Required(ErrorMessage = "Project title is required")]
        [StringLength(200, ErrorMessage = "Project title cannot exceed 200 characters")]
        public string ProjectTitle { get; set; } = string.Empty;

        public string? Description { get; set; }
    }

    public class ProjectMasterResponseDto
    {
        public int ProjectID { get; set; }
        public string ProjectTitle { get; set; } = string.Empty;
        public string? Description { get; set; }
    }
}
