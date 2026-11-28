using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentProjectManagementAPI.Models
{
    public class UserRole
    {
        [Key]
        public int RolePermissionID { get; set; }

        // FK -> Role
        [Required]
        [ForeignKey(nameof(Role))]
        public int RoleID { get; set; }

        // FK -> User
        [Required]
        [ForeignKey(nameof(User))]
        public int UserID { get; set; }

        // Navigation Properties
        public Role? Role { get; set; }

        public User? User { get; set; }
    }
}