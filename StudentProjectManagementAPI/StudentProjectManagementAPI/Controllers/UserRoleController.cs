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
    public class UserRoleController : ControllerBase
    {
        private readonly AppDbContext _context;

        public UserRoleController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetUserRoles([FromQuery] PaginationParams pagination, [FromQuery] int? userId = null, [FromQuery] int? roleId = null)
        {
            var query = _context.UserRoles
                .Include(ur => ur.Role)
                .Include(ur => ur.User)
                .AsQueryable();

            if (userId.HasValue) query = query.Where(ur => ur.UserID == userId.Value);
            if (roleId.HasValue) query = query.Where(ur => ur.RoleID == roleId.Value);

            if (!string.IsNullOrWhiteSpace(pagination.Search))
            {
                var search = pagination.Search.Trim().ToLower();
                query = query.Where(ur => (ur.User != null && ur.User.FullName.ToLower().Contains(search)) ||
                                          (ur.User != null && ur.User.Email.ToLower().Contains(search)) ||
                                          (ur.Role != null && ur.Role.RoleName.ToLower().Contains(search)));
            }

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((pagination.PageNumber - 1) * pagination.PageSize)
                .Take(pagination.PageSize)
                .Select(ur => new UserRoleResponseDto
                {
                    RolePermissionID = ur.RolePermissionID,
                    RoleID = ur.RoleID,
                    RoleName = ur.Role != null ? ur.Role.RoleName : null,
                    UserID = ur.UserID,
                    UserName = ur.User != null ? ur.User.FullName : null,
                    UserEmail = ur.User != null ? ur.User.Email : null
                })
                .ToListAsync();

            var result = new PagedResult<UserRoleResponseDto>(items, totalCount, pagination.PageNumber, pagination.PageSize);
            return Ok(new ApiResponse<PagedResult<UserRoleResponseDto>>
            {
                Success = true,
                Message = "User roles retrieved successfully.",
                Data = result
            });
        }

        [HttpGet("all")]
        public async Task<IActionResult> GetAllUserRoles()
        {
            var userRoles = await _context.UserRoles
                .Include(ur => ur.Role)
                .Include(ur => ur.User)
                .OrderBy(ur => ur.RolePermissionID)
                .Select(ur => new UserRoleResponseDto
                {
                    RolePermissionID = ur.RolePermissionID,
                    RoleID = ur.RoleID,
                    RoleName = ur.Role != null ? ur.Role.RoleName : null,
                    UserID = ur.UserID,
                    UserName = ur.User != null ? ur.User.FullName : null,
                    UserEmail = ur.User != null ? ur.User.Email : null
                })
                .ToListAsync();

            return Ok(new ApiResponse<IEnumerable<UserRoleResponseDto>>
            {
                Success = true,
                Message = "All user roles retrieved successfully.",
                Data = userRoles
            });
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetUserRole(int id)
        {
            var userRole = await _context.UserRoles
                .Include(ur => ur.Role)
                .Include(ur => ur.User)
                .FirstOrDefaultAsync(ur => ur.RolePermissionID == id);

            if (userRole == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"UserRole with ID {id} not found."
                });
            }

            return Ok(new ApiResponse<UserRoleResponseDto>
            {
                Success = true,
                Message = "User role retrieved successfully.",
                Data = new UserRoleResponseDto
                {
                    RolePermissionID = userRole.RolePermissionID,
                    RoleID = userRole.RoleID,
                    RoleName = userRole.Role?.RoleName,
                    UserID = userRole.UserID,
                    UserName = userRole.User?.FullName,
                    UserEmail = userRole.User?.Email
                }
            });
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> PostUserRole([FromBody] UserRoleCreateDto dto)
        {
            var roleExists = await _context.Roles.AnyAsync(r => r.RoleID == dto.RoleID);
            if (!roleExists)
                return BadRequest(new ApiResponse<object> { Success = false, Message = $"Role with ID {dto.RoleID} does not exist." });

            var userExists = await _context.Users.AnyAsync(u => u.UserID == dto.UserID);
            if (!userExists)
                return BadRequest(new ApiResponse<object> { Success = false, Message = $"User with ID {dto.UserID} does not exist." });

            var duplicate = await _context.UserRoles.AnyAsync(ur => ur.RoleID == dto.RoleID && ur.UserID == dto.UserID);
            if (duplicate)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Duplicate entry detected.",
                    Errors = new List<string> { "This user already has this role assigned." }
                });
            }

            var userRole = new UserRole
            {
                RoleID = dto.RoleID,
                UserID = dto.UserID
            };

            _context.UserRoles.Add(userRole);
            await _context.SaveChangesAsync();

            await _context.Entry(userRole).Reference(ur => ur.Role).LoadAsync();
            await _context.Entry(userRole).Reference(ur => ur.User).LoadAsync();

            var responseDto = new UserRoleResponseDto
            {
                RolePermissionID = userRole.RolePermissionID,
                RoleID = userRole.RoleID,
                RoleName = userRole.Role?.RoleName,
                UserID = userRole.UserID,
                UserName = userRole.User?.FullName,
                UserEmail = userRole.User?.Email
            };

            return CreatedAtAction(nameof(GetUserRole), new { id = userRole.RolePermissionID }, new ApiResponse<UserRoleResponseDto>
            {
                Success = true,
                Message = "User role assigned successfully.",
                Data = responseDto
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> DeleteUserRole(int id)
        {
            var userRole = await _context.UserRoles.FindAsync(id);
            if (userRole == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"UserRole with ID {id} not found."
                });
            }

            _context.UserRoles.Remove(userRole);
            await _context.SaveChangesAsync();

            return Ok(new ApiResponse
            {
                Success = true,
                Message = "User role assignment deleted successfully."
            });
        }
    }
}
