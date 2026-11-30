using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentProjectManagementAPI.Common;
using StudentProjectManagementAPI.Data;

namespace StudentProjectManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DashboardController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("admin")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> GetAdminDashboard()
        {
            var totalUsers = await _context.Users.CountAsync();
            var totalStudents = await _context.Users.CountAsync(u =>
                (u.Role != null && u.Role.RoleName.ToLower().Contains("student")) ||
                (u.UserType != null && u.UserType.UserTypeName.ToLower().Contains("student")));
            var totalFaculty = await _context.Users.CountAsync(u =>
                (u.Role != null && (u.Role.RoleName.ToLower().Contains("faculty") || u.Role.RoleName.ToLower().Contains("guide") || u.Role.RoleName.ToLower().Contains("mentor") || u.Role.RoleName.ToLower().Contains("hod"))) ||
                (u.UserType != null && (u.UserType.UserTypeName.ToLower().Contains("professor") || u.UserType.UserTypeName.ToLower().Contains("faculty"))));
            var totalProjects = await _context.ProjectMasters.CountAsync();
            var totalTasks = await _context.Tasks.CountAsync();

            var statusDistribution = await _context.Tasks
                .Include(t => t.TaskStatus)
                .GroupBy(t => t.TaskStatus != null ? t.TaskStatus.TaskStatusName : "Unknown")
                .Select(g => new { status = g.Key, count = g.Count() })
                .ToListAsync();

            var priorityDistribution = await _context.Tasks
                .Include(t => t.TaskPriority)
                .GroupBy(t => t.TaskPriority != null ? t.TaskPriority.TaskPriorityName : "Unknown")
                .Select(g => new { priority = g.Key, count = g.Count() })
                .ToListAsync();

            var recentProjects = await _context.ProjectAllocations
                .Include(pa => pa.ProjectMaster)
                .Include(pa => pa.Student)
                .Include(pa => pa.Faculty)
                .OrderByDescending(pa => pa.ProjectAllocationID)
                .Take(5)
                .Select(pa => new
                {
                    pa.ProjectAllocationID,
                    ProjectTitle = pa.ProjectMaster != null ? pa.ProjectMaster.ProjectTitle : "Untitled",
                    StudentName = pa.Student != null ? pa.Student.FullName : "Unassigned",
                    FacultyName = pa.Faculty != null ? pa.Faculty.FullName : "Unassigned",
                    pa.ProgressPercentage,
                    pa.OverAllGrade
                })
                .ToListAsync();

            var data = new
            {
                totalUsers,
                totalStudents,
                totalFaculty,
                totalProjects,
                totalTasks,
                statusDistribution,
                priorityDistribution,
                recentProjects
            };

            return Ok(new ApiResponse<object>
            {
                Success = true,
                Message = "Admin dashboard metrics retrieved successfully.",
                Data = data
            });
        }

        [HttpGet("faculty/{facultyId}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin,Faculty")]
        public async Task<IActionResult> GetFacultyDashboard(int facultyId)
        {
            if (User.IsInRole("Faculty") && !IsCurrentUser(facultyId)) return Forbid();
            var allocations = await _context.ProjectAllocations
                .Include(pa => pa.ProjectMaster)
                .Include(pa => pa.Student)
                .Where(pa => pa.FacultyID == facultyId)
                .ToListAsync();

            var allocationIds = allocations.Select(pa => pa.ProjectAllocationID).ToList();

            var tasks = await _context.Tasks
                .Include(t => t.TaskStatus)
                .Include(t => t.TaskPriority)
                .Include(t => t.ProjectAllocation)
                    .ThenInclude(pa => pa!.Student)
                .Include(t => t.ProjectAllocation)
                    .ThenInclude(pa => pa!.ProjectMaster)
                .Where(t => allocationIds.Contains(t.ProjectAllocationID))
                .ToListAsync();

            var now = DateTime.UtcNow;
            var assignedProjectsCount = allocations.Count;
            var supervisedStudentsCount = allocations.Select(pa => pa.StudentID).Distinct().Count();
            var pendingEvaluationsCount = allocations.Count(pa => string.IsNullOrEmpty(pa.OverAllGrade)) +
                                          tasks.Count(t => !t.EarnedScore.HasValue);
            var upcomingDeadlinesCount = tasks.Count(t => t.TaskDueDate.HasValue &&
                                                          t.TaskDueDate.Value > now &&
                                                          (t.TaskStatus == null || !t.TaskStatus.TaskStatusName.Equals("Completed", StringComparison.OrdinalIgnoreCase)));

            var projectList = allocations.Select(pa => new
            {
                pa.ProjectAllocationID,
                ProjectTitle = pa.ProjectMaster?.ProjectTitle ?? "Untitled",
                StudentName = pa.Student?.FullName ?? "Unassigned",
                pa.ProgressPercentage,
                pa.TotalTasksGiven,
                pa.TotalCompletedTasks,
                pa.OverAllGrade,
                StartDate = pa.ProjectStartDate,
                EndDate = pa.ProjectEndDate
            }).ToList();

            var recentTasks = tasks.OrderByDescending(t => t.TaskID).Take(8).Select(t => new
            {
                t.TaskID,
                t.TaskTitle,
                ProjectTitle = t.ProjectAllocation?.ProjectMaster?.ProjectTitle ?? "Untitled",
                StudentName = t.ProjectAllocation?.Student?.FullName ?? "Unassigned",
                Status = t.TaskStatus?.TaskStatusName ?? "Pending",
                Priority = t.TaskPriority?.TaskPriorityName ?? "Medium",
                DueDate = t.TaskDueDate,
                t.ProgressPercentage,
                t.EarnedScore,
                t.AssignedScore
            }).ToList();

            var data = new
            {
                assignedProjectsCount,
                supervisedStudentsCount,
                pendingEvaluationsCount,
                upcomingDeadlinesCount,
                projects = projectList,
                tasks = recentTasks
            };

            return Ok(new ApiResponse<object>
            {
                Success = true,
                Message = "Faculty dashboard metrics retrieved successfully.",
                Data = data
            });
        }

        [HttpGet("student/{studentId}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin,Faculty,Student")]
        public async Task<IActionResult> GetStudentDashboard(int studentId)
        {
            if (User.IsInRole("Student") && !IsCurrentUser(studentId)) return Forbid();
            if (User.IsInRole("Faculty") &&
                (!int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var facultyId) ||
                 !await _context.ProjectAllocations.AnyAsync(allocation => allocation.StudentID == studentId && allocation.FacultyID == facultyId)))
                return Forbid();
            var allocation = await _context.ProjectAllocations
                .Include(pa => pa.ProjectMaster)
                .Include(pa => pa.Faculty)
                .FirstOrDefaultAsync(pa => pa.StudentID == studentId);

            if (allocation == null)
            {
                return Ok(new ApiResponse<object>
                {
                    Success = true,
                    Message = "No project allocated to this student yet.",
                    Data = new
                    {
                        assignedProject = (object?)null,
                        totalTasks = 0,
                        pendingTasks = 0,
                        completedTasks = 0,
                        progressPercentage = 0,
                        tasks = new List<object>()
                    }
                });
            }

            var tasks = await _context.Tasks
                .Include(t => t.TaskStatus)
                .Include(t => t.TaskPriority)
                .Where(t => t.ProjectAllocationID == allocation.ProjectAllocationID)
                .OrderBy(t => t.TaskDueDate)
                .ToListAsync();

            var totalTasks = tasks.Count;
            var completedTasks = tasks.Count(t =>
                (t.TaskStatus != null && t.TaskStatus.TaskStatusName.Equals("Completed", StringComparison.OrdinalIgnoreCase)) ||
                t.ProgressPercentage >= 100);
            var pendingTasks = totalTasks - completedTasks;

            var taskList = tasks.Select(t => new
            {
                t.TaskID,
                t.TaskTitle,
                t.TaskDescription,
                Status = t.TaskStatus?.TaskStatusName ?? "Pending",
                StatusCss = t.TaskStatus?.TaskStatusCssClass ?? "badge-secondary",
                Priority = t.TaskPriority?.TaskPriorityName ?? "Medium",
                PriorityCss = t.TaskPriority?.TaskPriorityCssClass ?? "priority-medium",
                DueDate = t.TaskDueDate,
                t.ProgressPercentage,
                t.AssignedScore,
                t.EarnedScore,
                t.FacultyRemarks,
                t.StudentRemarks
            }).ToList();

            var data = new
            {
                assignedProject = new
                {
                    allocation.ProjectAllocationID,
                    ProjectTitle = allocation.ProjectMaster?.ProjectTitle ?? "Untitled",
                    Description = allocation.ProjectMaster?.Description,
                    FacultyName = allocation.Faculty?.FullName ?? "Unassigned",
                    allocation.ProgressPercentage,
                    allocation.OverAllGrade,
                    StartDate = allocation.ProjectStartDate,
                    EndDate = allocation.ProjectEndDate
                },
                totalTasks,
                pendingTasks,
                completedTasks,
                progressPercentage = allocation.ProgressPercentage,
                tasks = taskList
            };

            return Ok(new ApiResponse<object>
            {
                Success = true,
                Message = "Student dashboard metrics retrieved successfully.",
                Data = data
            });
        }

        // ==========================================
        // ANALYTICAL / REPORTING ENDPOINTS
        // ==========================================

        [HttpGet("reports/student-count")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> GetStudentCount()
        {
            var count = await _context.Users.CountAsync(x => x.UserType != null && x.UserType.UserTypeName == "Student");
            return Ok(ApiResponse<int>.SuccessResult(count));
        }

        [HttpGet("reports/faculty-count")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> GetFacultyCount()
        {
            var count = await _context.Users.CountAsync(x => x.UserType != null && x.UserType.UserTypeName == "Faculty");
            return Ok(ApiResponse<int>.SuccessResult(count));
        }

        [HttpGet("reports/project-count")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> GetProjectCount()
        {
            var count = await _context.ProjectMasters.CountAsync();
            return Ok(ApiResponse<int>.SuccessResult(count));
        }

        [HttpGet("reports/tasks-by-status")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> GetTaskCountInEachStatus()
        {
            var data = await _context.Tasks
                .Include(x => x.TaskStatus)
                .GroupBy(x => x.TaskStatus != null ? x.TaskStatus.TaskStatusName : "Unknown")
                .Select(t => new { status = t.Key, count = t.Count() })
                .ToListAsync();

            return Ok(ApiResponse<object>.SuccessResult(data));
        }

        [HttpGet("reports/tasks-by-priority")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> GetTaskCountInEachPriority()
        {
            var data = await _context.Tasks
                .Include(x => x.TaskPriority)
                .GroupBy(x => x.TaskPriority != null ? x.TaskPriority.TaskPriorityName : "Unknown")
                .Select(t => new { priority = t.Key, count = t.Count() })
                .ToListAsync();

            return Ok(ApiResponse<object>.SuccessResult(data));
        }

        [HttpGet("reports/faculty-projects")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> GetFacultyWiseProjectCount()
        {
            var data = await _context.ProjectAllocations
                .Include(p => p.Faculty)
                .GroupBy(p => p.Faculty != null ? p.Faculty.FullName : "Unknown")
                .Select(p => new { FacultyName = p.Key, ProjectCount = p.Count() })
                .ToListAsync();

            return Ok(ApiResponse<object>.SuccessResult(data));
        }

        [HttpGet("reports/overdue-tasks")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> GetNotCompletedTask()
        {
            var now = DateTime.UtcNow;
            var data = await _context.Tasks
                .Include(t => t.ProjectAllocation).ThenInclude(pa => pa!.Student)
                .Include(t => t.ProjectAllocation).ThenInclude(pa => pa!.Faculty)
                .Where(t => t.TaskDueDate.HasValue && t.TaskDueDate.Value < now && (t.TaskStatus == null || !t.TaskStatus.TaskStatusName.Equals("Completed", StringComparison.OrdinalIgnoreCase)))
                .Select(t => new
                {
                    TaskId = t.TaskID,
                    TaskTitle = t.TaskTitle,
                    Student = t.ProjectAllocation != null && t.ProjectAllocation.Student != null ? t.ProjectAllocation.Student.FullName : null,
                    Faculty = t.ProjectAllocation != null && t.ProjectAllocation.Faculty != null ? t.ProjectAllocation.Faculty.FullName : null,
                    DueDate = t.TaskDueDate,
                    DaysOverdue = (now - t.TaskDueDate!.Value).Days
                })
                .ToListAsync();

            return Ok(ApiResponse<object>.SuccessResult(data));
        }

        [HttpGet("reports/top-students-by-score")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> GetScoreWiseTopStudent()
        {
            var data = await _context.Tasks
                .Include(t => t.ProjectAllocation).ThenInclude(pa => pa!.Student)
                .Where(t => t.ProjectAllocation != null && t.ProjectAllocation.Student != null)
                .GroupBy(t => t.ProjectAllocation!.Student!.FullName)
                .Select(g => new
                {
                    StudentName = g.Key,
                    AvgScore = g.Average(t => t.EarnedScore ?? 0)
                })
                .OrderByDescending(g => g.AvgScore)
                .Take(10)
                .ToListAsync();

            return Ok(ApiResponse<object>.SuccessResult(data));
        }

        [HttpGet("reports/grade-distribution")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> GetGradeWiseStudentCount()
        {
            var data = await _context.ProjectAllocations
                .GroupBy(p => p.OverAllGrade ?? "Ungraded")
                .Select(g => new { Grade = g.Key, StudentCount = g.Count() })
                .ToListAsync();

            return Ok(ApiResponse<object>.SuccessResult(data));
        }
        private bool IsCurrentUser(int userId) =>
            int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var currentUserId) && currentUserId == userId;
    }
}
