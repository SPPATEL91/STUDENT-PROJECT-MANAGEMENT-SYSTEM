using System.ComponentModel.DataAnnotations;

namespace StudentProjectManagementAPI.DTOs
{
    public class UserTypeCreateDto
    {
        [Required(ErrorMessage = "User type name is required")]
        [StringLength(50, ErrorMessage = "User type name cannot exceed 50 characters")]
        public string UserTypeName { get; set; } = string.Empty;

        [StringLength(250, ErrorMessage = "Description cannot exceed 250 characters")]
        public string? Description { get; set; }
    }

    public class UserTypeUpdateDto
    {
        [Required(ErrorMessage = "User type name is required")]
        [StringLength(50, ErrorMessage = "User type name cannot exceed 50 characters")]
        public string UserTypeName { get; set; } = string.Empty;

        [StringLength(250, ErrorMessage = "Description cannot exceed 250 characters")]
        public string? Description { get; set; }
    }

    public class UserTypeResponseDto
    {
        public int UserTypeID { get; set; }
        public string UserTypeName { get; set; } = string.Empty;
        public string? Description { get; set; }
    }
}
