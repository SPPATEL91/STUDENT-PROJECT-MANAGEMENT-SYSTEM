using System.ComponentModel.DataAnnotations;

namespace StudentProjectManagementAPI.DTOs
{
    public class UserCreateDto
    {
        [Required(ErrorMessage = "Full name is required")]
        [StringLength(100, ErrorMessage = "Full name cannot exceed 100 characters")]
        public string FullName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Email is required")]
        [EmailAddress(ErrorMessage = "Invalid email format")]
        [StringLength(100, ErrorMessage = "Email cannot exceed 100 characters")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Password is required")]
        [MinLength(6, ErrorMessage = "Password must be at least 6 characters")]
        public string Password { get; set; } = string.Empty;

        [Required(ErrorMessage = "Mobile number is required")]
        [Phone(ErrorMessage = "Invalid mobile number format")]
        [StringLength(15, ErrorMessage = "Mobile number cannot exceed 15 characters")]
        public string MobileNumber { get; set; } = string.Empty;

        [StringLength(250, ErrorMessage = "Profile picture path cannot exceed 250 characters")]
        public string? ProfilePicturePath { get; set; }

        public bool IsActive { get; set; } = true;

        [Required(ErrorMessage = "RoleID is required")]
        public int RoleID { get; set; }

        [Required(ErrorMessage = "UserTypeID is required")]
        public int UserTypeID { get; set; }
    }

    public class UserUpdateDto
    {
        [Required(ErrorMessage = "Full name is required")]
        [StringLength(100, ErrorMessage = "Full name cannot exceed 100 characters")]
        public string FullName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Email is required")]
        [EmailAddress(ErrorMessage = "Invalid email format")]
        [StringLength(100, ErrorMessage = "Email cannot exceed 100 characters")]
        public string Email { get; set; } = string.Empty;

        public string? Password { get; set; }

        [Required(ErrorMessage = "Mobile number is required")]
        [Phone(ErrorMessage = "Invalid mobile number format")]
        [StringLength(15, ErrorMessage = "Mobile number cannot exceed 15 characters")]
        public string MobileNumber { get; set; } = string.Empty;

        [StringLength(250, ErrorMessage = "Profile picture path cannot exceed 250 characters")]
        public string? ProfilePicturePath { get; set; }

        public bool IsActive { get; set; }

        [Required(ErrorMessage = "RoleID is required")]
        public int RoleID { get; set; }

        [Required(ErrorMessage = "UserTypeID is required")]
        public int UserTypeID { get; set; }
    }

    public class UserResponseDto
    {
        public int UserID { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string MobileNumber { get; set; } = string.Empty;
        public string? ProfilePicturePath { get; set; }
        public bool IsActive { get; set; }
        public int RoleID { get; set; }
        public string? RoleName { get; set; }
        public int UserTypeID { get; set; }
        public string? UserTypeName { get; set; }
    }
}
