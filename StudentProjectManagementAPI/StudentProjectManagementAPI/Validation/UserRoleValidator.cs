using FluentValidation;
using StudentProjectManagementAPI.DTOs;

namespace StudentProjectManagementAPI.Validation
{
    public class UserRoleValidator : AbstractValidator<UserRoleCreateDto>
    {
        public UserRoleValidator()
        {
            RuleFor(x => x.RoleID).GreaterThan(0);
            RuleFor(x => x.UserID).GreaterThan(0);
        }
    }

    public class UserRoleUpdateValidator : AbstractValidator<UserRoleUpdateDto>
    {
        public UserRoleUpdateValidator()
        {
            RuleFor(x => x.RoleID).GreaterThan(0);
            RuleFor(x => x.UserID).GreaterThan(0);
        }
    }
}
