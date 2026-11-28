using System;
using FluentValidation;
using StudentProjectManagementAPI.DTOs;

namespace StudentProjectManagementAPI.Validation
{
    public class ProjectAllocationUpdateValidator : AbstractValidator<ProjectAllocationUpdateDto>
    {
        public ProjectAllocationUpdateValidator()
        {
            RuleFor(p => p.ProjectID)
                .GreaterThan(0).WithMessage("Project ID must be greater than 0.");

            RuleFor(p => p.StudentID)
                .GreaterThan(0).WithMessage("Student ID must be greater than 0.");

            RuleFor(p => p.FacultyID)
                .GreaterThan(0).WithMessage("Faculty ID must be greater than 0.");

            RuleFor(p => p.AssignedDate)
                .LessThanOrEqualTo(DateTime.Now).WithMessage("Assigned Date cannot be in the future.");

            RuleFor(p => p.ProjectStartDate)
                .LessThanOrEqualTo(p => p.ProjectEndDate).WithMessage("Project Start Date must be before or equal to Project End Date.");

            RuleFor(p => p.ProjectEndDate)
                .GreaterThanOrEqualTo(p => p.ProjectStartDate).WithMessage("Project End Date must be after or equal to Project Start Date.");

            RuleFor(p => p.TotalTasksGiven)
                .GreaterThanOrEqualTo(0).WithMessage("Total Tasks Given must be greater than or equal to 0.");

            RuleFor(p => p.TotalCompletedTasks)
                .GreaterThanOrEqualTo(0).WithMessage("Total Completed Tasks must be greater than or equal to 0.")
                .LessThanOrEqualTo(p => p.TotalTasksGiven).WithMessage("Total Completed Tasks cannot exceed Total Tasks Given.");

            RuleFor(p => p.ProgressPercentage)
                .InclusiveBetween(0, 100).WithMessage("Progress Percentage must be between 0 and 100.");

            RuleFor(p => p.OverAllGrade)
                .MaximumLength(1).WithMessage("Overall Grade cannot exceed 1 character.");
        }
    }
}
