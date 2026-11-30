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
    public class ProjectMasterController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ProjectMasterController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetProjects([FromQuery] PaginationParams pagination)
        {
            var query = _context.ProjectMasters.AsQueryable();

            if (!string.IsNullOrWhiteSpace(pagination.Search))
            {
                var search = pagination.Search.Trim().ToLower();
                query = query.Where(p => p.ProjectTitle.ToLower().Contains(search) ||
                                         (p.Description != null && p.Description.ToLower().Contains(search)));
            }

            var isDescending = string.Equals(pagination.SortOrder, "desc", StringComparison.OrdinalIgnoreCase);
            query = pagination.SortBy?.ToLower() switch
            {
                "title" or "projecttitle" => isDescending ? query.OrderByDescending(p => p.ProjectTitle) : query.OrderBy(p => p.ProjectTitle),
                "description" => isDescending ? query.OrderByDescending(p => p.Description) : query.OrderBy(p => p.Description),
                _ => isDescending ? query.OrderByDescending(p => p.ProjectID) : query.OrderBy(p => p.ProjectID)
            };

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((pagination.PageNumber - 1) * pagination.PageSize)
                .Take(pagination.PageSize)
                .Select(p => new ProjectMasterResponseDto
                {
                    ProjectID = p.ProjectID,
                    ProjectTitle = p.ProjectTitle,
                    Description = p.Description
                })
                .ToListAsync();

            var result = new PagedResult<ProjectMasterResponseDto>(items, totalCount, pagination.PageNumber, pagination.PageSize);
            return Ok(new ApiResponse<PagedResult<ProjectMasterResponseDto>>
            {
                Success = true,
                Message = "Projects retrieved successfully.",
                Data = result
            });
        }

        [HttpGet("all")]
        public async Task<IActionResult> GetAllProjects()
        {
            var projects = await _context.ProjectMasters
                .OrderBy(p => p.ProjectTitle)
                .Select(p => new ProjectMasterResponseDto
                {
                    ProjectID = p.ProjectID,
                    ProjectTitle = p.ProjectTitle,
                    Description = p.Description
                })
                .ToListAsync();

            return Ok(new ApiResponse<IEnumerable<ProjectMasterResponseDto>>
            {
                Success = true,
                Message = "All projects retrieved successfully.",
                Data = projects
            });
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetProject(int id)
        {
            var project = await _context.ProjectMasters.FindAsync(id);
            if (project == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"Project with ID {id} not found."
                });
            }

            return Ok(new ApiResponse<ProjectMasterResponseDto>
            {
                Success = true,
                Message = "Project retrieved successfully.",
                Data = new ProjectMasterResponseDto
                {
                    ProjectID = project.ProjectID,
                    ProjectTitle = project.ProjectTitle,
                    Description = project.Description
                }
            });
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Administrator,Super Admin,Faculty")]
        public async Task<IActionResult> PostProject([FromBody] ProjectMasterCreateDto dto)
        {
            var title = dto.ProjectTitle.Trim();
            var exists = await _context.ProjectMasters.AnyAsync(p => p.ProjectTitle.ToLower() == title.ToLower());
            if (exists)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Duplicate entry detected.",
                    Errors = new List<string> { $"A project with title '{title}' already exists." }
                });
            }

            var project = new ProjectMaster
            {
                ProjectTitle = title,
                Description = dto.Description
            };

            _context.ProjectMasters.Add(project);
            await _context.SaveChangesAsync();

            var responseDto = new ProjectMasterResponseDto
            {
                ProjectID = project.ProjectID,
                ProjectTitle = project.ProjectTitle,
                Description = project.Description
            };

            return CreatedAtAction(nameof(GetProject), new { id = project.ProjectID }, new ApiResponse<ProjectMasterResponseDto>
            {
                Success = true,
                Message = "Project created successfully.",
                Data = responseDto
            });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin,Faculty")]
        public async Task<IActionResult> PutProject(int id, [FromBody] ProjectMasterUpdateDto dto)
        {
            if (User.IsInRole("Faculty") &&
                (!int.TryParse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value, out var facultyId) ||
                 !await _context.ProjectAllocations.AnyAsync(allocation => allocation.ProjectID == id && allocation.FacultyID == facultyId)))
                return Forbid();

            var existingProject = await _context.ProjectMasters.FindAsync(id);
            if (existingProject == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"Project with ID {id} not found."
                });
            }

            var title = dto.ProjectTitle.Trim();
            var duplicate = await _context.ProjectMasters.AnyAsync(p => p.ProjectID != id && p.ProjectTitle.ToLower() == title.ToLower());
            if (duplicate)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Duplicate entry detected.",
                    Errors = new List<string> { $"Another project with title '{title}' already exists." }
                });
            }

            existingProject.ProjectTitle = title;
            existingProject.Description = dto.Description;

            await _context.SaveChangesAsync();
            return Ok(new ApiResponse<ProjectMasterResponseDto>
            {
                Success = true,
                Message = "Project updated successfully.",
                Data = new ProjectMasterResponseDto
                {
                    ProjectID = existingProject.ProjectID,
                    ProjectTitle = existingProject.ProjectTitle,
                    Description = existingProject.Description
                }
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> DeleteProject(int id)
        {
            var project = await _context.ProjectMasters.FindAsync(id);
            if (project == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"Project with ID {id} not found."
                });
            }

            var hasAllocations = await _context.ProjectAllocations.AnyAsync(pa => pa.ProjectID == id);
            if (hasAllocations)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Cannot delete project.",
                    Errors = new List<string> { "This project has active allocations and cannot be deleted." }
                });
            }

            _context.ProjectMasters.Remove(project);
            await _context.SaveChangesAsync();
            return Ok(new ApiResponse
            {
                Success = true,
                Message = "Project deleted successfully."
            });
        }
    }
}
