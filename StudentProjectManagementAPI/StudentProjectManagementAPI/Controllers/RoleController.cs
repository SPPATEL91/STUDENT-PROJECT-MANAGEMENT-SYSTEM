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
    public class RoleController : ControllerBase
    {
        private readonly AppDbContext _context;

        public RoleController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetRoles([FromQuery] PaginationParams pagination)
        {
            var query = _context.Roles.AsQueryable();

            if (!string.IsNullOrWhiteSpace(pagination.Search))
            {
                var search = pagination.Search.Trim().ToLower();
                query = query.Where(r => r.RoleName.ToLower().Contains(search) ||
                                         (r.Description != null && r.Description.ToLower().Contains(search)));
            }

            var isDescending = string.Equals(pagination.SortOrder, "desc", StringComparison.OrdinalIgnoreCase);
            query = pagination.SortBy?.ToLower() switch
            {
                "rolename" or "name" => isDescending ? query.OrderByDescending(r => r.RoleName) : query.OrderBy(r => r.RoleName),
                "description" => isDescending ? query.OrderByDescending(r => r.Description) : query.OrderBy(r => r.Description),
                _ => isDescending ? query.OrderByDescending(r => r.RoleID) : query.OrderBy(r => r.RoleID)
            };

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((pagination.PageNumber - 1) * pagination.PageSize)
                .Take(pagination.PageSize)
                .Select(r => new RoleResponseDto
                {
                    RoleID = r.RoleID,
                    RoleName = r.RoleName,
                    Description = r.Description
                })
                .ToListAsync();

            var result = new PagedResult<RoleResponseDto>(items, totalCount, pagination.PageNumber, pagination.PageSize);
            return Ok(new ApiResponse<PagedResult<RoleResponseDto>>
            {
                Success = true,
                Message = "Roles retrieved successfully.",
                Data = result
            });
        }

        [HttpGet("all")]
        public async Task<IActionResult> GetAllRoles()
        {
            var roles = await _context.Roles
                .OrderBy(r => r.RoleID)
                .Select(r => new RoleResponseDto
                {
                    RoleID = r.RoleID,
                    RoleName = r.RoleName,
                    Description = r.Description
                })
                .ToListAsync();

            return Ok(new ApiResponse<IEnumerable<RoleResponseDto>>
            {
                Success = true,
                Message = "All roles retrieved successfully.",
                Data = roles
            });
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetRole(int id)
        {
            var role = await _context.Roles.FindAsync(id);
            if (role == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"Role with ID {id} not found."
                });
            }

            return Ok(new ApiResponse<RoleResponseDto>
            {
                Success = true,
                Message = "Role retrieved successfully.",
                Data = new RoleResponseDto
                {
                    RoleID = role.RoleID,
                    RoleName = role.RoleName,
                    Description = role.Description
                }
            });
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> PostRole([FromBody] RoleCreateDto dto)
        {
            var name = dto.RoleName.Trim();
            var exists = await _context.Roles.AnyAsync(r => r.RoleName.ToLower() == name.ToLower());
            if (exists)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Duplicate entry detected.",
                    Errors = new List<string> { $"A role with the name '{name}' already exists." }
                });
            }

            var role = new Role
            {
                RoleName = name,
                Description = dto.Description
            };

            _context.Roles.Add(role);
            await _context.SaveChangesAsync();

            var responseDto = new RoleResponseDto
            {
                RoleID = role.RoleID,
                RoleName = role.RoleName,
                Description = role.Description
            };

            return CreatedAtAction(nameof(GetRole), new { id = role.RoleID }, new ApiResponse<RoleResponseDto>
            {
                Success = true,
                Message = "Role created successfully.",
                Data = responseDto
            });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> PutRole(int id, [FromBody] RoleUpdateDto dto)
        {
            var existingRole = await _context.Roles.FindAsync(id);
            if (existingRole == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"Role with ID {id} not found."
                });
            }

            var name = dto.RoleName.Trim();
            var duplicateExists = await _context.Roles.AnyAsync(r => r.RoleID != id && r.RoleName.ToLower() == name.ToLower());
            if (duplicateExists)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Duplicate entry detected.",
                    Errors = new List<string> { $"Another role with the name '{name}' already exists." }
                });
            }

            existingRole.RoleName = name;
            existingRole.Description = dto.Description;

            await _context.SaveChangesAsync();
            return Ok(new ApiResponse<RoleResponseDto>
            {
                Success = true,
                Message = "Role updated successfully.",
                Data = new RoleResponseDto
                {
                    RoleID = existingRole.RoleID,
                    RoleName = existingRole.RoleName,
                    Description = existingRole.Description
                }
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> DeleteRole(int id)
        {
            var role = await _context.Roles.FindAsync(id);
            if (role == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"Role with ID {id} not found."
                });
            }

            var isUsedInUsers = await _context.Users.AnyAsync(u => u.RoleID == id);
            var isUsedInUserRoles = await _context.UserRoles.AnyAsync(ur => ur.RoleID == id);
            if (isUsedInUsers || isUsedInUserRoles)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Cannot delete role.",
                    Errors = new List<string> { "This role is currently assigned to one or more users and cannot be deleted." }
                });
            }

            _context.Roles.Remove(role);
            await _context.SaveChangesAsync();
            return Ok(new ApiResponse
            {
                Success = true,
                Message = "Role deleted successfully."
            });
        }
    }
}
