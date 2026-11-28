using FluentValidation;
using StudentProjectManagementAPI.DTOs;

namespace StudentProjectManagementAPI.Validation
{
    public class TaskValidator : AbstractValidator<TaskCreateDto>
    {
        public TaskValidator()
        {
            RuleFor(x => x.ProjectAllocationID).GreaterThan(0);
            RuleFor(x => x.TaskStatusID).GreaterThan(0);
            RuleFor(x => x.TaskPriorityID).GreaterThan(0);
            RuleFor(x => x.TaskTitle).NotEmpty().MaximumLength(200);
            RuleFor(x => x.AssignedScore).InclusiveBetween(0, 100);
            RuleFor(x => x.EarnedScore).InclusiveBetween(0, 100).When(x => x.EarnedScore.HasValue);
            RuleFor(x => x.ProgressPercentage).InclusiveBetween(0, 100);
            RuleFor(x => x.TaskAssignedDate).NotEmpty();
            RuleFor(x => x.TaskDescription).MaximumLength(2000).When(x => x.TaskDescription != null);
            RuleFor(x => x.FacultyRemarks).MaximumLength(500).When(x => x.FacultyRemarks != null);
            RuleFor(x => x.StudentRemarks).MaximumLength(500).When(x => x.StudentRemarks != null);
        }
    }

    public class TaskUpdateValidator : AbstractValidator<TaskUpdateDto>
    {
        public TaskUpdateValidator()
        {
            RuleFor(x => x.ProjectAllocationID).GreaterThan(0);
            RuleFor(x => x.TaskStatusID).GreaterThan(0);
            RuleFor(x => x.TaskPriorityID).GreaterThan(0);
            RuleFor(x => x.TaskTitle).NotEmpty().MaximumLength(200);
            RuleFor(x => x.AssignedScore).InclusiveBetween(0, 100);
            RuleFor(x => x.EarnedScore).InclusiveBetween(0, 100).When(x => x.EarnedScore.HasValue);
            RuleFor(x => x.ProgressPercentage).InclusiveBetween(0, 100);
            RuleFor(x => x.TaskAssignedDate).NotEmpty();
            RuleFor(x => x.TaskDescription).MaximumLength(2000).When(x => x.TaskDescription != null);
            RuleFor(x => x.FacultyRemarks).MaximumLength(500).When(x => x.FacultyRemarks != null);
            RuleFor(x => x.StudentRemarks).MaximumLength(500).When(x => x.StudentRemarks != null);
        }
    }
}
