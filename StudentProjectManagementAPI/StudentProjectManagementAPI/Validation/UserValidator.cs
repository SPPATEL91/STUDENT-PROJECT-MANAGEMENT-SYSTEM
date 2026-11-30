using FluentValidation;
using StudentProjectManagementAPI.DTOs;

namespace StudentProjectManagementAPI.Validation
{
    public class UserValidator : AbstractValidator<UserCreateDto>
    {
        public UserValidator()
        {
            RuleFor(x => x.FullName).NotEmpty().MaximumLength(100);
            RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(100);
            RuleFor(x => x.Password).NotEmpty().MinimumLength(10);
            RuleFor(x => x.MobileNumber).NotEmpty().MaximumLength(15);
            RuleFor(x => x.ProfilePicturePath).MaximumLength(250).When(x => x.ProfilePicturePath != null);
            RuleFor(x => x.RoleID).GreaterThan(0);
            RuleFor(x => x.UserTypeID).GreaterThan(0);
        }
    }

    public class UserUpdateValidator : AbstractValidator<UserUpdateDto>
    {
        public UserUpdateValidator()
        {
            RuleFor(x => x.Password).MinimumLength(10).When(x => !string.IsNullOrWhiteSpace(x.Password));
            RuleFor(x => x.FullName).NotEmpty().MaximumLength(100);
            RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(100);
            RuleFor(x => x.MobileNumber).NotEmpty().MaximumLength(15);
            RuleFor(x => x.ProfilePicturePath).MaximumLength(250).When(x => x.ProfilePicturePath != null);
            RuleFor(x => x.RoleID).GreaterThan(0);
            RuleFor(x => x.UserTypeID).GreaterThan(0);
        }
    }
}
