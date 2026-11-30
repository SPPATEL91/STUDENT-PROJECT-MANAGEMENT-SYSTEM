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
    public class ProjectAllocationController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ProjectAllocationController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetProjectAllocations(
            [FromQuery] PaginationParams pagination,
            [FromQuery] int? studentId = null,
            [FromQuery] int? facultyId = null,
            [FromQuery] int? projectId = null)
        {
            var query = ScopeAllocations(_context.ProjectAllocations)
                .Include(p => p.ProjectMaster)
                .Include(p => p.Student)
                .Include(p => p.Faculty)
                .AsQueryable();

            if (studentId.HasValue) query = query.Where(p => p.StudentID == studentId.Value);
            if (facultyId.HasValue) query = query.Where(p => p.FacultyID == facultyId.Value);
            if (projectId.HasValue) query = query.Where(p => p.ProjectID == projectId.Value);

            if (!string.IsNullOrWhiteSpace(pagination.Search))
            {
                var search = pagination.Search.Trim().ToLower();
                query = query.Where(p => (p.ProjectMaster != null && p.ProjectMaster.ProjectTitle.ToLower().Contains(search)) ||
                                         (p.Student != null && p.Student.FullName.ToLower().Contains(search)) ||
                                         (p.Faculty != null && p.Faculty.FullName.ToLower().Contains(search)));
            }

            var isDescending = string.Equals(pagination.SortOrder, "desc", StringComparison.OrdinalIgnoreCase);
            query = pagination.SortBy?.ToLower() switch
            {
                "projecttitle" or "title" => isDescending ? query.OrderByDescending(p => p.ProjectMaster != null ? p.ProjectMaster.ProjectTitle : "") : query.OrderBy(p => p.ProjectMaster != null ? p.ProjectMaster.ProjectTitle : ""),
                "student" or "studentname" => isDescending ? query.OrderByDescending(p => p.Student != null ? p.Student.FullName : "") : query.OrderBy(p => p.Student != null ? p.Student.FullName : ""),
                "faculty" or "facultyname" => isDescending ? query.OrderByDescending(p => p.Faculty != null ? p.Faculty.FullName : "") : query.OrderBy(p => p.Faculty != null ? p.Faculty.FullName : ""),
                "progress" or "progresspercentage" => isDescending ? query.OrderByDescending(p => p.ProgressPercentage) : query.OrderBy(p => p.ProgressPercentage),
                "assigneddate" => isDescending ? query.OrderByDescending(p => p.AssignedDate) : query.OrderBy(p => p.AssignedDate),
                _ => isDescending ? query.OrderByDescending(p => p.ProjectAllocationID) : query.OrderBy(p => p.ProjectAllocationID)
            };

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((pagination.PageNumber - 1) * pagination.PageSize)
                .Take(pagination.PageSize)
                .Select(p => new ProjectAllocationResponseDto
                {
                    ProjectAllocationID = p.ProjectAllocationID,
                    ProjectID = p.ProjectID,
                    ProjectTitle = p.ProjectMaster != null ? p.ProjectMaster.ProjectTitle : null,
                    StudentID = p.StudentID,
                    StudentName = p.Student != null ? p.Student.FullName : null,
                    FacultyID = p.FacultyID,
                    FacultyName = p.Faculty != null ? p.Faculty.FullName : null,
                    AssignedDate = p.AssignedDate,
                    ProjectStartDate = p.ProjectStartDate,
                    ProjectEndDate = p.ProjectEndDate,
                    TotalTasksGiven = p.TotalTasksGiven,
                    TotalCompletedTasks = p.TotalCompletedTasks,
                    ProgressPercentage = p.ProgressPercentage,
                    OverAllGrade = p.OverAllGrade
                })
                .ToListAsync();

            var result = new PagedResult<ProjectAllocationResponseDto>(items, totalCount, pagination.PageNumber, pagination.PageSize);
            return Ok(new ApiResponse<PagedResult<ProjectAllocationResponseDto>>
            {
                Success = true,
                Message = "Project allocations retrieved successfully.",
                Data = result
            });
        }

        [HttpGet("all")]
        public async Task<IActionResult> GetAllAllocations()
        {
            var allocations = await ScopeAllocations(_context.ProjectAllocations)
                .Include(p => p.ProjectMaster)
                .Include(p => p.Student)
                .Include(p => p.Faculty)
                .OrderByDescending(p => p.ProjectAllocationID)
                .Select(p => new ProjectAllocationResponseDto
                {
                    ProjectAllocationID = p.ProjectAllocationID,
                    ProjectID = p.ProjectID,
                    ProjectTitle = p.ProjectMaster != null ? p.ProjectMaster.ProjectTitle : null,
                    StudentID = p.StudentID,
                    StudentName = p.Student != null ? p.Student.FullName : null,
                    FacultyID = p.FacultyID,
                    FacultyName = p.Faculty != null ? p.Faculty.FullName : null,
                    AssignedDate = p.AssignedDate,
                    ProjectStartDate = p.ProjectStartDate,
                    ProjectEndDate = p.ProjectEndDate,
                    TotalTasksGiven = p.TotalTasksGiven,
                    TotalCompletedTasks = p.TotalCompletedTasks,
                    ProgressPercentage = p.ProgressPercentage,
                    OverAllGrade = p.OverAllGrade
                })
                .ToListAsync();

            return Ok(new ApiResponse<IEnumerable<ProjectAllocationResponseDto>>
            {
                Success = true,
                Message = "All project allocations retrieved successfully.",
                Data = allocations
            });
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetProjectAllocation(int id)
        {
            var p = await ScopeAllocations(_context.ProjectAllocations)
                .Include(a => a.ProjectMaster)
                .Include(a => a.Student)
                .Include(a => a.Faculty)
                .FirstOrDefaultAsync(a => a.ProjectAllocationID == id);

            if (p == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"ProjectAllocation with ID {id} not found."
                });
            }

            return Ok(new ApiResponse<ProjectAllocationResponseDto>
            {
                Success = true,
                Message = "Project allocation retrieved successfully.",
                Data = new ProjectAllocationResponseDto
                {
                    ProjectAllocationID = p.ProjectAllocationID,
                    ProjectID = p.ProjectID,
                    ProjectTitle = p.ProjectMaster?.ProjectTitle,
                    StudentID = p.StudentID,
                    StudentName = p.Student?.FullName,
                    FacultyID = p.FacultyID,
                    FacultyName = p.Faculty?.FullName,
                    AssignedDate = p.AssignedDate,
                    ProjectStartDate = p.ProjectStartDate,
                    ProjectEndDate = p.ProjectEndDate,
                    TotalTasksGiven = p.TotalTasksGiven,
                    TotalCompletedTasks = p.TotalCompletedTasks,
                    ProgressPercentage = p.ProgressPercentage,
                    OverAllGrade = p.OverAllGrade
                }
            });
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Administrator,Super Admin,Faculty")]
        public async Task<IActionResult> PostProjectAllocation([FromBody] ProjectAllocationCreateDto dto)
        {
            var projectExists = await _context.ProjectMasters.AnyAsync(pm => pm.ProjectID == dto.ProjectID);
            if (!projectExists)
                return BadRequest(new ApiResponse<object> { Success = false, Message = $"Project with ID {dto.ProjectID} does not exist." });

            var studentExists = await _context.Users.AnyAsync(u => u.UserID == dto.StudentID);
            if (!studentExists)
                return BadRequest(new ApiResponse<object> { Success = false, Message = $"Student with ID {dto.StudentID} does not exist." });

            var facultyExists = await _context.Users.AnyAsync(u => u.UserID == dto.FacultyID);
            if (!facultyExists)
                return BadRequest(new ApiResponse<object> { Success = false, Message = $"Faculty with ID {dto.FacultyID} does not exist." });

            if (User.IsInRole("Faculty") && !IsCurrentUser(dto.FacultyID)) return Forbid();

            var alreadyAllocated = await _context.ProjectAllocations.AnyAsync(pa => pa.ProjectID == dto.ProjectID && pa.StudentID == dto.StudentID);
            if (alreadyAllocated)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Duplicate allocation detected.",
                    Errors = new List<string> { "This student is already allocated to this project." }
                });
            }

            var allocation = new ProjectAllocation
            {
                ProjectID = dto.ProjectID,
                StudentID = dto.StudentID,
                FacultyID = dto.FacultyID,
                AssignedDate = dto.AssignedDate == default ? DateTime.UtcNow : dto.AssignedDate,
                ProjectStartDate = dto.ProjectStartDate,
                ProjectEndDate = dto.ProjectEndDate,
                TotalTasksGiven = dto.TotalTasksGiven,
                TotalCompletedTasks = dto.TotalCompletedTasks,
                ProgressPercentage = dto.ProgressPercentage,
                OverAllGrade = dto.OverAllGrade
            };

            _context.ProjectAllocations.Add(allocation);
            await _context.SaveChangesAsync();

            await _context.Entry(allocation).Reference(a => a.ProjectMaster).LoadAsync();
            await _context.Entry(allocation).Reference(a => a.Student).LoadAsync();
            await _context.Entry(allocation).Reference(a => a.Faculty).LoadAsync();

            var responseDto = new ProjectAllocationResponseDto
            {
                ProjectAllocationID = allocation.ProjectAllocationID,
                ProjectID = allocation.ProjectID,
                ProjectTitle = allocation.ProjectMaster?.ProjectTitle,
                StudentID = allocation.StudentID,
                StudentName = allocation.Student?.FullName,
                FacultyID = allocation.FacultyID,
                FacultyName = allocation.Faculty?.FullName,
                AssignedDate = allocation.AssignedDate,
                ProjectStartDate = allocation.ProjectStartDate,
                ProjectEndDate = allocation.ProjectEndDate,
                TotalTasksGiven = allocation.TotalTasksGiven,
                TotalCompletedTasks = allocation.TotalCompletedTasks,
                ProgressPercentage = allocation.ProgressPercentage,
                OverAllGrade = allocation.OverAllGrade
            };

            return CreatedAtAction(nameof(GetProjectAllocation), new { id = allocation.ProjectAllocationID }, new ApiResponse<ProjectAllocationResponseDto>
            {
                Success = true,
                Message = "Project allocation created successfully.",
                Data = responseDto
            });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin,Faculty")]
        public async Task<IActionResult> PutProjectAllocation(int id, [FromBody] ProjectAllocationUpdateDto dto)
        {
            var allocation = await _context.ProjectAllocations.FindAsync(id);
            if (allocation == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"ProjectAllocation with ID {id} not found."
                });
            }

            if (!CanAccessAllocation(allocation)) return Forbid();

            var projectExists = await _context.ProjectMasters.AnyAsync(pm => pm.ProjectID == dto.ProjectID);
            if (!projectExists)
                return BadRequest(new ApiResponse<object> { Success = false, Message = $"Project with ID {dto.ProjectID} does not exist." });

            var studentExists = await _context.Users.AnyAsync(u => u.UserID == dto.StudentID);
            if (!studentExists)
                return BadRequest(new ApiResponse<object> { Success = false, Message = $"Student with ID {dto.StudentID} does not exist." });

            var facultyExists = await _context.Users.AnyAsync(u => u.UserID == dto.FacultyID);
            if (!facultyExists)
                return BadRequest(new ApiResponse<object> { Success = false, Message = $"Faculty with ID {dto.FacultyID} does not exist." });

            allocation.ProjectID = dto.ProjectID;
            allocation.StudentID = dto.StudentID;
            allocation.FacultyID = dto.FacultyID;
            allocation.AssignedDate = dto.AssignedDate;
            allocation.ProjectStartDate = dto.ProjectStartDate;
            allocation.ProjectEndDate = dto.ProjectEndDate;
            allocation.TotalTasksGiven = dto.TotalTasksGiven;
            allocation.TotalCompletedTasks = dto.TotalCompletedTasks;
            allocation.ProgressPercentage = dto.ProgressPercentage;
            allocation.OverAllGrade = dto.OverAllGrade;

            await _context.SaveChangesAsync();

            return Ok(new ApiResponse
            {
                Success = true,
                Message = "Project allocation updated successfully."
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> DeleteProjectAllocation(int id)
        {
            var allocation = await _context.ProjectAllocations.FindAsync(id);
            if (allocation == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"ProjectAllocation with ID {id} not found."
                });
            }

            var hasTasks = await _context.Tasks.AnyAsync(t => t.ProjectAllocationID == id);
            if (hasTasks)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Cannot delete allocation.",
                    Errors = new List<string> { "This allocation has associated tasks. Delete or reassign tasks first." }
                });
            }

            _context.ProjectAllocations.Remove(allocation);
            await _context.SaveChangesAsync();

            return Ok(new ApiResponse
            {
                Success = true,
                Message = "Project allocation deleted successfully."
            });
        }

        private IQueryable<ProjectAllocation> ScopeAllocations(IQueryable<ProjectAllocation> query)
        {
            if (User.IsInRole("Student") && int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var studentId))
                return query.Where(allocation => allocation.StudentID == studentId);
            if (User.IsInRole("Faculty") && int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var facultyId))
                return query.Where(allocation => allocation.FacultyID == facultyId);
            return query;
        }

        private bool CanAccessAllocation(ProjectAllocation allocation) =>
            User.IsInRole("Admin") || User.IsInRole("Administrator") || User.IsInRole("Super Admin") ||
            (User.IsInRole("Student") && IsCurrentUser(allocation.StudentID)) ||
            (User.IsInRole("Faculty") && IsCurrentUser(allocation.FacultyID));

        private bool IsCurrentUser(int userId) =>
            int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var currentUserId) && currentUserId == userId;
    }
}
