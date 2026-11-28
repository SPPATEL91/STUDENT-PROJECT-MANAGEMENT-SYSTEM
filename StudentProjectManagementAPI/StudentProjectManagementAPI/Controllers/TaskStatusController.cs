using Microsoft.AspNetCore.Authorization;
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
    public class TaskStatusController : ControllerBase
    {
        private readonly AppDbContext _context;

        public TaskStatusController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetTaskStatuses([FromQuery] PaginationParams? pagination = null)
        {
            var query = _context.TaskStatuses.AsQueryable();

            if (pagination != null && !string.IsNullOrWhiteSpace(pagination.Search))
            {
                var search = pagination.Search.Trim().ToLower();
                query = query.Where(s => s.TaskStatusName.ToLower().Contains(search));
            }

            var statuses = await query
                .OrderBy(s => s.TaskStatusID)
                .Select(s => new TaskStatusResponseDto
                {
                    TaskStatusID = s.TaskStatusID,
                    TaskStatusName = s.TaskStatusName,
                    TaskStatusCssClass = s.TaskStatusCssClass
                })
                .ToListAsync();

            return Ok(new ApiResponse<IEnumerable<TaskStatusResponseDto>>
            {
                Success = true,
                Message = "Task statuses retrieved successfully.",
                Data = statuses
            });
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetTaskStatus(int id)
        {
            var taskStatus = await _context.TaskStatuses.FindAsync(id);
            if (taskStatus == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"TaskStatus with ID {id} not found."
                });
            }

            return Ok(new ApiResponse<TaskStatusResponseDto>
            {
                Success = true,
                Message = "Task status retrieved successfully.",
                Data = new TaskStatusResponseDto
                {
                    TaskStatusID = taskStatus.TaskStatusID,
                    TaskStatusName = taskStatus.TaskStatusName,
                    TaskStatusCssClass = taskStatus.TaskStatusCssClass
                }
            });
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> PostTaskStatus([FromBody] TaskStatusCreateDto dto)
        {
            var name = dto.TaskStatusName.Trim();
            var exists = await _context.TaskStatuses.AnyAsync(s => s.TaskStatusName.ToLower() == name.ToLower());
            if (exists)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Duplicate entry detected.",
                    Errors = new List<string> { $"Task status '{name}' already exists." }
                });
            }

            var taskStatus = new SPMTaskStatus
            {
                TaskStatusName = name,
                TaskStatusCssClass = dto.TaskStatusCssClass.Trim()
            };

            _context.TaskStatuses.Add(taskStatus);
            await _context.SaveChangesAsync();

            var responseDto = new TaskStatusResponseDto
            {
                TaskStatusID = taskStatus.TaskStatusID,
                TaskStatusName = taskStatus.TaskStatusName,
                TaskStatusCssClass = taskStatus.TaskStatusCssClass
            };

            return CreatedAtAction(nameof(GetTaskStatus), new { id = taskStatus.TaskStatusID }, new ApiResponse<TaskStatusResponseDto>
            {
                Success = true,
                Message = "Task status created successfully.",
                Data = responseDto
            });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> PutTaskStatus(int id, [FromBody] TaskStatusUpdateDto dto)
        {
            var existingStatus = await _context.TaskStatuses.FindAsync(id);
            if (existingStatus == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"TaskStatus with ID {id} not found."
                });
            }

            var name = dto.TaskStatusName.Trim();
            var duplicate = await _context.TaskStatuses.AnyAsync(s => s.TaskStatusID != id && s.TaskStatusName.ToLower() == name.ToLower());
            if (duplicate)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Duplicate entry detected.",
                    Errors = new List<string> { $"Another task status '{name}' already exists." }
                });
            }

            existingStatus.TaskStatusName = name;
            existingStatus.TaskStatusCssClass = dto.TaskStatusCssClass.Trim();

            await _context.SaveChangesAsync();
            return Ok(new ApiResponse<TaskStatusResponseDto>
            {
                Success = true,
                Message = "Task status updated successfully.",
                Data = new TaskStatusResponseDto
                {
                    TaskStatusID = existingStatus.TaskStatusID,
                    TaskStatusName = existingStatus.TaskStatusName,
                    TaskStatusCssClass = existingStatus.TaskStatusCssClass
                }
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> DeleteTaskStatus(int id)
        {
            var taskStatus = await _context.TaskStatuses.FindAsync(id);
            if (taskStatus == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"TaskStatus with ID {id} not found."
                });
            }

            var isUsedInTasks = await _context.Tasks.AnyAsync(t => t.TaskStatusID == id);
            if (isUsedInTasks)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Cannot delete task status.",
                    Errors = new List<string> { "This task status is currently in use by one or more tasks and cannot be deleted." }
                });
            }

            _context.TaskStatuses.Remove(taskStatus);
            await _context.SaveChangesAsync();
            return Ok(new ApiResponse
            {
                Success = true,
                Message = "Task status deleted successfully."
            });
        }
    }
}
