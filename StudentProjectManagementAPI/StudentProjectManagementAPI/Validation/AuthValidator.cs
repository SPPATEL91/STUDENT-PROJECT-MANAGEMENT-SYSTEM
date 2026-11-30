using FluentValidation;
using StudentProjectManagementAPI.DTOs;

namespace StudentProjectManagementAPI.Validation
{
    public class RegisterStudentRequestValidator : AbstractValidator<RegisterStudentRequestDto>
    {
        public RegisterStudentRequestValidator()
        {
            RuleFor(x => x.FullName).NotEmpty().MaximumLength(100);
            RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(100);
            RuleFor(x => x.Password).NotEmpty().MinimumLength(10).MaximumLength(200);
            RuleFor(x => x.MobileNumber).NotEmpty().MaximumLength(15);
        }
    }

    public class LoginRequestValidator : AbstractValidator<LoginRequestDto>
    {
        public LoginRequestValidator()
        {
            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Email is required.")
                .EmailAddress().WithMessage("A valid email address is required.");

            RuleFor(x => x.Password)
                .NotEmpty().WithMessage("Password is required.");
        }
    }
}
