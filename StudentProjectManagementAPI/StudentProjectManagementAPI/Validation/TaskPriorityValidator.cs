using FluentValidation;
using StudentProjectManagementAPI.DTOs;

namespace StudentProjectManagementAPI.Validation
{
    public class TaskPriorityValidator : AbstractValidator<TaskPriorityCreateDto>
    {
        public TaskPriorityValidator()
        {
            RuleFor(x => x.TaskPriorityName).NotEmpty().MaximumLength(20);
            RuleFor(x => x.TaskPriorityCssClass).NotEmpty().MaximumLength(100);
        }
    }

    public class TaskPriorityUpdateValidator : AbstractValidator<TaskPriorityUpdateDto>
    {
        public TaskPriorityUpdateValidator()
        {
            RuleFor(x => x.TaskPriorityName).NotEmpty().MaximumLength(20);
            RuleFor(x => x.TaskPriorityCssClass).NotEmpty().MaximumLength(100);
        }
    }
}
