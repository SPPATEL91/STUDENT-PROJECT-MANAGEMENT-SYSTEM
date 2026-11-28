using System.ComponentModel.DataAnnotations;

namespace StudentProjectManagementAPI.Models
{
    public class ProjectMaster
    {
        [Key]
        public int ProjectID { get; set; }

        [Required]
        [StringLength(200)]
        public string ProjectTitle { get; set; } = string.Empty;

        public string? Description { get; set; }
    }
}