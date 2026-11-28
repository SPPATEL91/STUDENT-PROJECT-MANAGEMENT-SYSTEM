using FluentValidation;
using StudentProjectManagementAPI.DTOs;

namespace StudentProjectManagementAPI.Validation
{
    public class RoleValidator : AbstractValidator<RoleCreateDto>
    {
        public RoleValidator()
        {
            RuleFor(x => x.RoleName).NotEmpty().MaximumLength(50);
            RuleFor(x => x.Description).MaximumLength(250).When(x => x.Description != null);
        }
    }

    public class RoleUpdateValidator : AbstractValidator<RoleUpdateDto>
    {
        public RoleUpdateValidator()
        {
            RuleFor(x => x.RoleName).NotEmpty().MaximumLength(50);
            RuleFor(x => x.Description).MaximumLength(250).When(x => x.Description != null);
        }
    }
}
