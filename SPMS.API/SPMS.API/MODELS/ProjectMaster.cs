using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SPM.API.Models
{
    [Table("SPM_ProjectMaster")]
    public class ProjectMaster
    {
        [Key]
        public int ProjectID { get; set; }

        [Required]
        [StringLength(200)]
        public string ProjectTitle { get; set; }

        public string? Description { get; set; }

        public ICollection<ProjectAllocation>? ProjectAllocations { get; set; }
    }
}