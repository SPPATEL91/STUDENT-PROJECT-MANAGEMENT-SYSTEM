using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SPM.API.Models
{
    [Table("SPM_TaskStatus")]
    public class ProjectTaskStatus
    {
        [Key]
        public int TaskStatusID { get; set; }

        [Required]
        [StringLength(20)]
        public string TaskStatusName { get; set; }

        [Required]
        [StringLength(100)]
        public string TaskStatusCssClass { get; set; }

        public ICollection<ProjectTask>? Tasks { get; set; }
    }
}