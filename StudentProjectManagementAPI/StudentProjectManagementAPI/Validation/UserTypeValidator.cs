using FluentValidation;
using StudentProjectManagementAPI.DTOs;

namespace StudentProjectManagementAPI.Validation
{
    public class UserTypeValidator : AbstractValidator<UserTypeCreateDto>
    {
        public UserTypeValidator()
        {
            RuleFor(x => x.UserTypeName).NotEmpty().MaximumLength(50);
            RuleFor(x => x.Description).MaximumLength(250).When(x => x.Description != null);
        }
    }

    public class UserTypeUpdateValidator : AbstractValidator<UserTypeUpdateDto>
    {
        public UserTypeUpdateValidator()
        {
            RuleFor(x => x.UserTypeName).NotEmpty().MaximumLength(50);
            RuleFor(x => x.Description).MaximumLength(250).When(x => x.Description != null);
        }
    }
}
