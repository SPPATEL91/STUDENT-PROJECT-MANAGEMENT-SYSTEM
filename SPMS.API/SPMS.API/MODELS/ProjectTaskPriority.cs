using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SPM.API.Models
{
    [Table("SPM_TaskPriority")]
    public class ProjectTaskPriority
    {
        [Key]
        public int TaskPriorityID { get; set; }

        [Required]
        [StringLength(20)]
        public string TaskPriorityName { get; set; }

        [Required]
        [StringLength(20)]
        public string TaskPriorityCssClass { get; set; }

        public ICollection<ProjectTask>? Tasks { get; set; }
    }
}