using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SPM.API.Models
{
    [Table("SPM_User")]
    public class User
    {
        [Key]
        public int UserID { get; set; }

        [Required]
        public int UserTypeID { get; set; }

        [Required]
        [StringLength(150)]
        public string FullName { get; set; }

        [StringLength(100)]
        public string? UserCode { get; set; }

        [Required]
        [EmailAddress]
        [StringLength(150)]
        public string Email { get; set; }

        [Required]
        public string Password { get; set; }

        [Required]
        [StringLength(15)]
        public string MobileNumber { get; set; }

        [Required]
        [StringLength(500)]
        public string ProfilePicturePath { get; set; }

        [Required]
        public bool IsActive { get; set; }

        public bool? IsDeleted { get; set; }

        [ForeignKey("UserTypeID")]
        public UserType? UserType { get; set; }

        public ICollection<UserRole>? UserRoles { get; set; }

        public ICollection<ProjectAllocation>? StudentProjects { get; set; }

        public ICollection<ProjectAllocation>? FacultyProjects { get; set; }
    }
}