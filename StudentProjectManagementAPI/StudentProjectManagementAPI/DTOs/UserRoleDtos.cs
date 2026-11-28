using System.ComponentModel.DataAnnotations;

namespace StudentProjectManagementAPI.DTOs
{
    public class UserRoleCreateDto
    {
        [Required(ErrorMessage = "RoleID is required")]
        public int RoleID { get; set; }

        [Required(ErrorMessage = "UserID is required")]
        public int UserID { get; set; }
    }

    public class UserRoleUpdateDto
    {
        [Required(ErrorMessage = "RoleID is required")]
        public int RoleID { get; set; }

        [Required(ErrorMessage = "UserID is required")]
        public int UserID { get; set; }
    }

    public class UserRoleResponseDto
    {
        public int RolePermissionID { get; set; }
        public int RoleID { get; set; }
        public string? RoleName { get; set; }
        public int UserID { get; set; }
        public string? UserName { get; set; }
        public string? UserEmail { get; set; }
    }
}
