using FluentValidation;
using StudentProjectManagementAPI.DTOs;

namespace StudentProjectManagementAPI.Validation
{
    public class TaskStatusValidator : AbstractValidator<TaskStatusCreateDto>
    {
        public TaskStatusValidator()
        {
            RuleFor(x => x.TaskStatusName).NotEmpty().MaximumLength(20);
            RuleFor(x => x.TaskStatusCssClass).NotEmpty().MaximumLength(100);
        }
    }

    public class TaskStatusUpdateValidator : AbstractValidator<TaskStatusUpdateDto>
    {
        public TaskStatusUpdateValidator()
        {
            RuleFor(x => x.TaskStatusName).NotEmpty().MaximumLength(20);
            RuleFor(x => x.TaskStatusCssClass).NotEmpty().MaximumLength(100);
        }
    }
}
