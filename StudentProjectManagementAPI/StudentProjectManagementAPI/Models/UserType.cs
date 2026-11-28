using System.ComponentModel.DataAnnotations;

namespace StudentProjectManagementAPI.Models
{
    public class UserType
    {
        [Key]
        public int UserTypeID { get; set; }

        [Required]
        [StringLength(50)]
        public string UserTypeName { get; set; } = string.Empty;

        [StringLength(250)]
        public string? Description { get; set; }
    }
}
