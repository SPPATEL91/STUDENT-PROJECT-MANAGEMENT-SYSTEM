using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentProjectManagementAPI.Common;
using StudentProjectManagementAPI.Data;
using StudentProjectManagementAPI.DTOs;
using StudentProjectManagementAPI.Models;

namespace StudentProjectManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class TaskController : ControllerBase
    {
        private readonly AppDbContext _context;

        public TaskController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetTasks(
            [FromQuery] PaginationParams pagination,
            [FromQuery] int? allocationId = null,
            [FromQuery] int? statusId = null,
            [FromQuery] int? priorityId = null,
            [FromQuery] int? studentId = null,
            [FromQuery] int? facultyId = null)
        {
            var query = _context.Tasks
                .Include(t => t.ProjectAllocation)
                    .ThenInclude(pa => pa!.ProjectMaster)
                .Include(t => t.ProjectAllocation)
                    .ThenInclude(pa => pa!.Student)
                .Include(t => t.TaskStatus)
                .Include(t => t.TaskPriority)
                .AsQueryable();
            query = ScopeTasks(query);

            if (allocationId.HasValue) query = query.Where(t => t.ProjectAllocationID == allocationId.Value);
            if (statusId.HasValue) query = query.Where(t => t.TaskStatusID == statusId.Value);
            if (priorityId.HasValue) query = query.Where(t => t.TaskPriorityID == priorityId.Value);
            if (studentId.HasValue) query = query.Where(t => t.ProjectAllocation != null && t.ProjectAllocation.StudentID == studentId.Value);
            if (facultyId.HasValue) query = query.Where(t => t.ProjectAllocation != null && t.ProjectAllocation.FacultyID == facultyId.Value);

            if (!string.IsNullOrWhiteSpace(pagination.Search))
            {
                var search = pagination.Search.Trim().ToLower();
                query = query.Where(t => t.TaskTitle.ToLower().Contains(search) ||
                                         (t.TaskDescription != null && t.TaskDescription.ToLower().Contains(search)) ||
                                         (t.ProjectAllocation != null && t.ProjectAllocation.ProjectMaster != null && t.ProjectAllocation.ProjectMaster.ProjectTitle.ToLower().Contains(search)));
            }

            var isDescending = string.Equals(pagination.SortOrder, "desc", StringComparison.OrdinalIgnoreCase);
            query = pagination.SortBy?.ToLower() switch
            {
                "title" or "tasktitle" => isDescending ? query.OrderByDescending(t => t.TaskTitle) : query.OrderBy(t => t.TaskTitle),
                "status" or "taskstatus" => isDescending ? query.OrderByDescending(t => t.TaskStatus != null ? t.TaskStatus.TaskStatusName : "") : query.OrderBy(t => t.TaskStatus != null ? t.TaskStatus.TaskStatusName : ""),
                "priority" => isDescending ? query.OrderByDescending(t => t.TaskPriority != null ? t.TaskPriority.TaskPriorityName : "") : query.OrderBy(t => t.TaskPriority != null ? t.TaskPriority.TaskPriorityName : ""),
                "duedate" or "taskduedate" => isDescending ? query.OrderByDescending(t => t.TaskDueDate) : query.OrderBy(t => t.TaskDueDate),
                "progress" or "progresspercentage" => isDescending ? query.OrderByDescending(t => t.ProgressPercentage) : query.OrderBy(t => t.ProgressPercentage),
                _ => isDescending ? query.OrderByDescending(t => t.TaskID) : query.OrderBy(t => t.TaskID)
            };

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((pagination.PageNumber - 1) * pagination.PageSize)
                .Take(pagination.PageSize)
                .Select(t => new TaskResponseDto
                {
                    TaskID = t.TaskID,
                    ProjectAllocationID = t.ProjectAllocationID,
                    ProjectTitle = t.ProjectAllocation != null && t.ProjectAllocation.ProjectMaster != null ? t.ProjectAllocation.ProjectMaster.ProjectTitle : null,
                    StudentName = t.ProjectAllocation != null && t.ProjectAllocation.Student != null ? t.ProjectAllocation.Student.FullName : null,
                    TaskStatusID = t.TaskStatusID,
                    TaskStatusName = t.TaskStatus != null ? t.TaskStatus.TaskStatusName : null,
                    TaskPriorityID = t.TaskPriorityID,
                    TaskPriorityName = t.TaskPriority != null ? t.TaskPriority.TaskPriorityName : null,
                    TaskTitle = t.TaskTitle,
                    TaskDescription = t.TaskDescription,
                    AssignedScore = t.AssignedScore,
                    EarnedScore = t.EarnedScore,
                    ProgressPercentage = t.ProgressPercentage,
                    TaskAssignedDate = t.TaskAssignedDate,
                    TaskStartDate = t.TaskStartDate,
                    TaskDueDate = t.TaskDueDate,
                    TaskCompletedDate = t.TaskCompletedDate,
                    NextFollowUpDate = t.NextFollowUpDate,
                    FacultyRemarks = t.FacultyRemarks,
                    StudentRemarks = t.StudentRemarks
                })
                .ToListAsync();

            var result = new PagedResult<TaskResponseDto>(items, totalCount, pagination.PageNumber, pagination.PageSize);
            return Ok(new ApiResponse<PagedResult<TaskResponseDto>>
            {
                Success = true,
                Message = "Tasks retrieved successfully.",
                Data = result
            });
        }

        [HttpGet("all")]
        public async Task<IActionResult> GetAllTasks()
        {
            var tasks = await ScopeTasks(_context.Tasks
                .Include(t => t.ProjectAllocation)
                    .ThenInclude(pa => pa!.ProjectMaster)
                .Include(t => t.ProjectAllocation)
                    .ThenInclude(pa => pa!.Student)
                .Include(t => t.TaskStatus)
                .Include(t => t.TaskPriority))
                .OrderByDescending(t => t.TaskID)
                .Select(t => new TaskResponseDto
                {
                    TaskID = t.TaskID,
                    ProjectAllocationID = t.ProjectAllocationID,
                    ProjectTitle = t.ProjectAllocation != null && t.ProjectAllocation.ProjectMaster != null ? t.ProjectAllocation.ProjectMaster.ProjectTitle : null,
                    StudentName = t.ProjectAllocation != null && t.ProjectAllocation.Student != null ? t.ProjectAllocation.Student.FullName : null,
                    TaskStatusID = t.TaskStatusID,
                    TaskStatusName = t.TaskStatus != null ? t.TaskStatus.TaskStatusName : null,
                    TaskPriorityID = t.TaskPriorityID,
                    TaskPriorityName = t.TaskPriority != null ? t.TaskPriority.TaskPriorityName : null,
                    TaskTitle = t.TaskTitle,
                    TaskDescription = t.TaskDescription,
                    AssignedScore = t.AssignedScore,
                    EarnedScore = t.EarnedScore,
                    ProgressPercentage = t.ProgressPercentage,
                    TaskAssignedDate = t.TaskAssignedDate,
                    TaskStartDate = t.TaskStartDate,
                    TaskDueDate = t.TaskDueDate,
                    TaskCompletedDate = t.TaskCompletedDate,
                    NextFollowUpDate = t.NextFollowUpDate,
                    FacultyRemarks = t.FacultyRemarks,
                    StudentRemarks = t.StudentRemarks
                })
                .ToListAsync();

            return Ok(new ApiResponse<IEnumerable<TaskResponseDto>>
            {
                Success = true,
                Message = "All tasks retrieved successfully.",
                Data = tasks
            });
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetTask(int id)
        {
            var t = await ScopeTasks(_context.Tasks
                .Include(x => x.ProjectAllocation)
                    .ThenInclude(pa => pa!.ProjectMaster)
                .Include(x => x.ProjectAllocation)
                    .ThenInclude(pa => pa!.Student)
                .Include(x => x.TaskStatus)
                .Include(x => x.TaskPriority))
                .FirstOrDefaultAsync(x => x.TaskID == id);

            if (t == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"Task with ID {id} not found."
                });
            }

            return Ok(new ApiResponse<TaskResponseDto>
            {
                Success = true,
                Message = "Task retrieved successfully.",
                Data = new TaskResponseDto
                {
                    TaskID = t.TaskID,
                    ProjectAllocationID = t.ProjectAllocationID,
                    ProjectTitle = t.ProjectAllocation?.ProjectMaster?.ProjectTitle,
                    StudentName = t.ProjectAllocation?.Student?.FullName,
                    TaskStatusID = t.TaskStatusID,
                    TaskStatusName = t.TaskStatus?.TaskStatusName,
                    TaskPriorityID = t.TaskPriorityID,
                    TaskPriorityName = t.TaskPriority?.TaskPriorityName,
                    TaskTitle = t.TaskTitle,
                    TaskDescription = t.TaskDescription,
                    AssignedScore = t.AssignedScore,
                    EarnedScore = t.EarnedScore,
                    ProgressPercentage = t.ProgressPercentage,
                    TaskAssignedDate = t.TaskAssignedDate,
                    TaskStartDate = t.TaskStartDate,
                    TaskDueDate = t.TaskDueDate,
                    TaskCompletedDate = t.TaskCompletedDate,
                    NextFollowUpDate = t.NextFollowUpDate,
                    FacultyRemarks = t.FacultyRemarks,
                    StudentRemarks = t.StudentRemarks
                }
            });
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Administrator,Super Admin,Faculty")]
        public async Task<IActionResult> PostTask([FromBody] TaskCreateDto dto)
        {
            var allocationExists = await _context.ProjectAllocations.AnyAsync(pa => pa.ProjectAllocationID == dto.ProjectAllocationID);
            if (!allocationExists)
                return BadRequest(new ApiResponse<object> { Success = false, Message = $"ProjectAllocation with ID {dto.ProjectAllocationID} does not exist." });
            if (User.IsInRole("Faculty") &&
                (!int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var currentFacultyId) ||
                 !await _context.ProjectAllocations.AnyAsync(pa => pa.ProjectAllocationID == dto.ProjectAllocationID && pa.FacultyID == currentFacultyId)))
                return Forbid();

            var statusExists = await _context.TaskStatuses.AnyAsync(s => s.TaskStatusID == dto.TaskStatusID);
            if (!statusExists)
                return BadRequest(new ApiResponse<object> { Success = false, Message = $"TaskStatus with ID {dto.TaskStatusID} does not exist." });

            var priorityExists = await _context.TaskPriorities.AnyAsync(p => p.TaskPriorityID == dto.TaskPriorityID);
            if (!priorityExists)
                return BadRequest(new ApiResponse<object> { Success = false, Message = $"TaskPriority with ID {dto.TaskPriorityID} does not exist." });

            var title = dto.TaskTitle.Trim();
            var duplicateTitle = await _context.Tasks.AnyAsync(t => t.ProjectAllocationID == dto.ProjectAllocationID && t.TaskTitle.ToLower() == title.ToLower());
            if (duplicateTitle)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Duplicate entry detected.",
                    Errors = new List<string> { $"A task with title '{title}' already exists for this project allocation." }
                });
            }

            var task = new SPMTask
            {
                ProjectAllocationID = dto.ProjectAllocationID,
                TaskStatusID = dto.TaskStatusID,
                TaskPriorityID = dto.TaskPriorityID,
                TaskTitle = title,
                TaskDescription = dto.TaskDescription,
                AssignedScore = dto.AssignedScore,
                EarnedScore = dto.EarnedScore,
                ProgressPercentage = dto.ProgressPercentage,
                TaskAssignedDate = dto.TaskAssignedDate == default ? DateTime.UtcNow : dto.TaskAssignedDate,
                TaskStartDate = dto.TaskStartDate,
                TaskDueDate = dto.TaskDueDate,
                TaskCompletedDate = dto.TaskCompletedDate,
                NextFollowUpDate = dto.NextFollowUpDate,
                FacultyRemarks = dto.FacultyRemarks,
                StudentRemarks = dto.StudentRemarks
            };

            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();

            // Recalculate parent project allocation progress & task counts
            await RecalculateAllocationProgress(dto.ProjectAllocationID);

            await _context.Entry(task).Reference(x => x.ProjectAllocation).LoadAsync();
            if (task.ProjectAllocation != null)
            {
                await _context.Entry(task.ProjectAllocation).Reference(pa => pa.ProjectMaster).LoadAsync();
                await _context.Entry(task.ProjectAllocation).Reference(pa => pa.Student).LoadAsync();
            }
            await _context.Entry(task).Reference(x => x.TaskStatus).LoadAsync();
            await _context.Entry(task).Reference(x => x.TaskPriority).LoadAsync();

            var responseDto = new TaskResponseDto
            {
                TaskID = task.TaskID,
                ProjectAllocationID = task.ProjectAllocationID,
                ProjectTitle = task.ProjectAllocation?.ProjectMaster?.ProjectTitle,
                StudentName = task.ProjectAllocation?.Student?.FullName,
                TaskStatusID = task.TaskStatusID,
                TaskStatusName = task.TaskStatus?.TaskStatusName,
                TaskPriorityID = task.TaskPriorityID,
                TaskPriorityName = task.TaskPriority?.TaskPriorityName,
                TaskTitle = task.TaskTitle,
                TaskDescription = task.TaskDescription,
                AssignedScore = task.AssignedScore,
                EarnedScore = task.EarnedScore,
                ProgressPercentage = task.ProgressPercentage,
                TaskAssignedDate = task.TaskAssignedDate,
                TaskStartDate = task.TaskStartDate,
                TaskDueDate = task.TaskDueDate,
                TaskCompletedDate = task.TaskCompletedDate,
                NextFollowUpDate = task.NextFollowUpDate,
                FacultyRemarks = task.FacultyRemarks,
                StudentRemarks = task.StudentRemarks
            };

            return CreatedAtAction(nameof(GetTask), new { id = task.TaskID }, new ApiResponse<TaskResponseDto>
            {
                Success = true,
                Message = "Task created successfully and project progress updated.",
                Data = responseDto
            });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin,Faculty")]
        public async Task<IActionResult> PutTask(int id, [FromBody] TaskUpdateDto dto)
        {
            var task = await _context.Tasks.FindAsync(id);
            if (task == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"Task with ID {id} not found."
                });
            }
            if (!await CanAccessTask(task.TaskID)) return Forbid();

            var allocationExists = await _context.ProjectAllocations.AnyAsync(pa => pa.ProjectAllocationID == dto.ProjectAllocationID);
            if (!allocationExists)
                return BadRequest(new ApiResponse<object> { Success = false, Message = $"ProjectAllocation with ID {dto.ProjectAllocationID} does not exist." });

            var statusExists = await _context.TaskStatuses.AnyAsync(s => s.TaskStatusID == dto.TaskStatusID);
            if (!statusExists)
                return BadRequest(new ApiResponse<object> { Success = false, Message = $"TaskStatus with ID {dto.TaskStatusID} does not exist." });

            var priorityExists = await _context.TaskPriorities.AnyAsync(p => p.TaskPriorityID == dto.TaskPriorityID);
            if (!priorityExists)
                return BadRequest(new ApiResponse<object> { Success = false, Message = $"TaskPriority with ID {dto.TaskPriorityID} does not exist." });

            var title = dto.TaskTitle.Trim();
            var duplicate = await _context.Tasks.AnyAsync(t => t.TaskID != id && t.ProjectAllocationID == dto.ProjectAllocationID && t.TaskTitle.ToLower() == title.ToLower());
            if (duplicate)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Duplicate entry detected.",
                    Errors = new List<string> { $"Another task with title '{title}' already exists for this project." }
                });
            }

            var oldAllocationId = task.ProjectAllocationID;

            task.ProjectAllocationID = dto.ProjectAllocationID;
            task.TaskStatusID = dto.TaskStatusID;
            task.TaskPriorityID = dto.TaskPriorityID;
            task.TaskTitle = title;
            task.TaskDescription = dto.TaskDescription;
            task.AssignedScore = dto.AssignedScore;
            task.EarnedScore = dto.EarnedScore;
            task.ProgressPercentage = dto.ProgressPercentage;
            task.TaskAssignedDate = dto.TaskAssignedDate;
            task.TaskStartDate = dto.TaskStartDate;
            task.TaskDueDate = dto.TaskDueDate;
            task.TaskCompletedDate = dto.TaskCompletedDate;
            task.NextFollowUpDate = dto.NextFollowUpDate;
            task.FacultyRemarks = dto.FacultyRemarks;
            task.StudentRemarks = dto.StudentRemarks;

            await _context.SaveChangesAsync();

            // Recalculate progress for current and previous allocation (if changed)
            await RecalculateAllocationProgress(task.ProjectAllocationID);
            if (oldAllocationId != task.ProjectAllocationID)
            {
                await RecalculateAllocationProgress(oldAllocationId);
            }

            return Ok(new ApiResponse
            {
                Success = true,
                Message = "Task updated successfully and project progress updated."
            });
        }

        [HttpPatch("{id}/status")]
        [Authorize(Roles = "Admin,Administrator,Super Admin,Faculty,Student")]
        public async Task<IActionResult> UpdateTaskStatus(int id, [FromBody] TaskStatusQuickUpdateDto dto)
        {
            var task = await _context.Tasks.FindAsync(id);
            if (task == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"Task with ID {id} not found."
                });
            }
            if (!await CanAccessTask(task.TaskID)) return Forbid();

            var status = await _context.TaskStatuses.FindAsync(dto.TaskStatusID);
            if (status == null)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"Task status with ID {dto.TaskStatusID} not found."
                });
            }

            task.TaskStatusID = dto.TaskStatusID;
            if (dto.ProgressPercentage.HasValue)
            {
                task.ProgressPercentage = dto.ProgressPercentage.Value;
            }
            else if (status.TaskStatusName.Equals("Completed", StringComparison.OrdinalIgnoreCase))
            {
                task.ProgressPercentage = 100;
                task.TaskCompletedDate = DateTime.UtcNow;
            }

            if (!string.IsNullOrWhiteSpace(dto.Remarks))
            {
                task.StudentRemarks = dto.Remarks;
            }

            await _context.SaveChangesAsync();
            await RecalculateAllocationProgress(task.ProjectAllocationID, updateGrade: !User.IsInRole("Student"));

            return Ok(new ApiResponse
            {
                Success = true,
                Message = "Task status updated successfully."
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin,Faculty")]
        public async Task<IActionResult> DeleteTask(int id)
        {
            var task = await _context.Tasks.FindAsync(id);
            if (task == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"Task with ID {id} not found."
                });
            }
            if (!await CanAccessTask(task.TaskID)) return Forbid();

            var allocationId = task.ProjectAllocationID;
            _context.Tasks.Remove(task);
            await _context.SaveChangesAsync();

            await RecalculateAllocationProgress(allocationId);

            return Ok(new ApiResponse
            {
                Success = true,
                Message = "Task deleted successfully and project progress updated."
            });
        }

        private async Task RecalculateAllocationProgress(int allocationId, bool updateGrade = true)
        {
            var allocation = await _context.ProjectAllocations.FindAsync(allocationId);
            if (allocation == null) return;

            var tasks = await _context.Tasks
                .Include(t => t.TaskStatus)
                .Where(t => t.ProjectAllocationID == allocationId)
                .ToListAsync();

            allocation.TotalTasksGiven = tasks.Count;
            allocation.TotalCompletedTasks = tasks.Count(t =>
                (t.TaskStatus != null && t.TaskStatus.TaskStatusName.Equals("Completed", StringComparison.OrdinalIgnoreCase)) ||
                t.ProgressPercentage >= 100);

            if (allocation.TotalTasksGiven > 0)
            {
                allocation.ProgressPercentage = Math.Round(tasks.Average(t => t.ProgressPercentage), 2);
            }
            else
            {
                allocation.ProgressPercentage = 0;
            }

            // Students can update task progress, but only staff changes may adjust the grade.
            if (updateGrade)
            {
                if (allocation.ProgressPercentage >= 90) allocation.OverAllGrade = "A";
                else if (allocation.ProgressPercentage >= 75) allocation.OverAllGrade = "B";
                else if (allocation.ProgressPercentage >= 50) allocation.OverAllGrade = "C";
                else if (allocation.ProgressPercentage > 0) allocation.OverAllGrade = "D";
                else allocation.OverAllGrade = "F";
            }

            await _context.SaveChangesAsync();
        }

        private IQueryable<SPMTask> ScopeTasks(IQueryable<SPMTask> query)
        {
            if (User.IsInRole("Student") && int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var studentId))
                return query.Where(task => task.ProjectAllocation != null && task.ProjectAllocation.StudentID == studentId);
            if (User.IsInRole("Faculty") && int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var facultyId))
                return query.Where(task => task.ProjectAllocation != null && task.ProjectAllocation.FacultyID == facultyId);
            return query;
        }

        private Task<bool> CanAccessTask(int taskId) => ScopeTasks(_context.Tasks).AnyAsync(task => task.TaskID == taskId);
    }

    public class TaskStatusQuickUpdateDto
    {
        public int TaskStatusID { get; set; }
        public decimal? ProgressPercentage { get; set; }
        public string? Remarks { get; set; }
    }
}
