using FluentValidation;
using StudentProjectManagementAPI.DTOs;

namespace StudentProjectManagementAPI.Validation
{
    public class ProjectMasterValidator : AbstractValidator<ProjectMasterCreateDto>
    {
        public ProjectMasterValidator()
        {
            RuleFor(x => x.ProjectTitle).NotEmpty().MaximumLength(200);
            RuleFor(x => x.Description).MaximumLength(1000).When(x => x.Description != null);
        }
    }

    public class ProjectMasterUpdateValidator : AbstractValidator<ProjectMasterUpdateDto>
    {
        public ProjectMasterUpdateValidator()
        {
            RuleFor(x => x.ProjectTitle).NotEmpty().MaximumLength(200);
            RuleFor(x => x.Description).MaximumLength(1000).When(x => x.Description != null);
        }
    }
}
