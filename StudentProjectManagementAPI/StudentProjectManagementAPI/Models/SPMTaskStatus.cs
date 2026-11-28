using System.ComponentModel.DataAnnotations;

namespace StudentProjectManagementAPI.Models
{
    public class SPMTaskStatus
    {
        [Key]
        public int TaskStatusID { get; set; }

        [Required]
        [StringLength(20)]
        public string TaskStatusName { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string TaskStatusCssClass { get; set; } = string.Empty;
    }
}