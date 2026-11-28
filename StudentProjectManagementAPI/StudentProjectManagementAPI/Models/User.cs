using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentProjectManagementAPI.Models
{
    public class User
    {
        [Key]
        public int UserID { get; set; }

        [Required]
        [StringLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [StringLength(100)]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Password { get; set; } = string.Empty;

        [Required]
        [StringLength(15)]
        public string MobileNumber { get; set; } = string.Empty;

        [StringLength(250)]
        public string? ProfilePicturePath { get; set; }

        public bool IsActive { get; set; }

        // FK -> Role
        [Required]
        [ForeignKey(nameof(Role))]
        public int RoleID { get; set; }

        // FK -> UserType
        [Required]
        [ForeignKey(nameof(UserType))]
        public int UserTypeID { get; set; }

        // Navigation Properties
        public Role? Role { get; set; }

        public UserType? UserType { get; set; }
    }
}