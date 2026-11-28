using System.ComponentModel.DataAnnotations;

namespace StudentProjectManagementAPI.Models
{
    public class SPMTaskPriority
    {
        [Key]
        public int TaskPriorityID { get; set; }

        [Required]
        [StringLength(20)]
        public string TaskPriorityName { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string TaskPriorityCssClass { get; set; } = string.Empty;
    }
}