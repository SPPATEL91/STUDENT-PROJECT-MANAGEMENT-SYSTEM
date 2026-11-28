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
    public class TaskPriorityController : ControllerBase
    {
        private readonly AppDbContext _context;

        public TaskPriorityController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetTaskPriorities([FromQuery] PaginationParams? pagination = null)
        {
            var query = _context.TaskPriorities.AsQueryable();

            if (pagination != null && !string.IsNullOrWhiteSpace(pagination.Search))
            {
                var search = pagination.Search.Trim().ToLower();
                query = query.Where(p => p.TaskPriorityName.ToLower().Contains(search));
            }

            var priorities = await query
                .OrderBy(p => p.TaskPriorityID)
                .Select(p => new TaskPriorityResponseDto
                {
                    TaskPriorityID = p.TaskPriorityID,
                    TaskPriorityName = p.TaskPriorityName,
                    TaskPriorityCssClass = p.TaskPriorityCssClass
                })
                .ToListAsync();

            return Ok(new ApiResponse<IEnumerable<TaskPriorityResponseDto>>
            {
                Success = true,
                Message = "Task priorities retrieved successfully.",
                Data = priorities
            });
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetTaskPriority(int id)
        {
            var p = await _context.TaskPriorities.FindAsync(id);
            if (p == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"TaskPriority with ID {id} not found."
                });
            }

            return Ok(new ApiResponse<TaskPriorityResponseDto>
            {
                Success = true,
                Message = "Task priority retrieved successfully.",
                Data = new TaskPriorityResponseDto
                {
                    TaskPriorityID = p.TaskPriorityID,
                    TaskPriorityName = p.TaskPriorityName,
                    TaskPriorityCssClass = p.TaskPriorityCssClass
                }
            });
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Administrator,Super Admin,Faculty")]
        public async Task<IActionResult> PostTaskPriority([FromBody] TaskPriorityCreateDto dto)
        {
            var name = dto.TaskPriorityName.Trim();
            var exists = await _context.TaskPriorities.AnyAsync(p => p.TaskPriorityName.ToLower() == name.ToLower());
            if (exists)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Duplicate entry detected.",
                    Errors = new List<string> { $"Task priority '{name}' already exists." }
                });
            }

            var taskPriority = new SPMTaskPriority
            {
                TaskPriorityName = name,
                TaskPriorityCssClass = dto.TaskPriorityCssClass.Trim()
            };

            _context.TaskPriorities.Add(taskPriority);
            await _context.SaveChangesAsync();

            var responseDto = new TaskPriorityResponseDto
            {
                TaskPriorityID = taskPriority.TaskPriorityID,
                TaskPriorityName = taskPriority.TaskPriorityName,
                TaskPriorityCssClass = taskPriority.TaskPriorityCssClass
            };

            return CreatedAtAction(nameof(GetTaskPriority), new { id = taskPriority.TaskPriorityID }, new ApiResponse<TaskPriorityResponseDto>
            {
                Success = true,
                Message = "Task priority created successfully.",
                Data = responseDto
            });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin,Faculty")]
        public async Task<IActionResult> PutTaskPriority(int id, [FromBody] TaskPriorityUpdateDto dto)
        {
            var existingPriority = await _context.TaskPriorities.FindAsync(id);
            if (existingPriority == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"TaskPriority with ID {id} not found."
                });
            }

            var name = dto.TaskPriorityName.Trim();
            var duplicate = await _context.TaskPriorities.AnyAsync(p => p.TaskPriorityID != id && p.TaskPriorityName.ToLower() == name.ToLower());
            if (duplicate)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Duplicate entry detected.",
                    Errors = new List<string> { $"Another task priority '{name}' already exists." }
                });
            }

            existingPriority.TaskPriorityName = name;
            existingPriority.TaskPriorityCssClass = dto.TaskPriorityCssClass.Trim();

            await _context.SaveChangesAsync();
            return Ok(new ApiResponse<TaskPriorityResponseDto>
            {
                Success = true,
                Message = "Task priority updated successfully.",
                Data = new TaskPriorityResponseDto
                {
                    TaskPriorityID = existingPriority.TaskPriorityID,
                    TaskPriorityName = existingPriority.TaskPriorityName,
                    TaskPriorityCssClass = existingPriority.TaskPriorityCssClass
                }
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> DeleteTaskPriority(int id)
        {
            var taskPriority = await _context.TaskPriorities.FindAsync(id);
            if (taskPriority == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"TaskPriority with ID {id} not found."
                });
            }

            var isUsedInTasks = await _context.Tasks.AnyAsync(t => t.TaskPriorityID == id);
            if (isUsedInTasks)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Cannot delete task priority.",
                    Errors = new List<string> { "This task priority is currently in use by one or more tasks and cannot be deleted." }
                });
            }

            _context.TaskPriorities.Remove(taskPriority);
            await _context.SaveChangesAsync();
            return Ok(new ApiResponse
            {
                Success = true,
                Message = "Task priority deleted successfully."
            });
        }
    }
}
