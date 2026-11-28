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
    public class UserTypeController : ControllerBase
    {
        private readonly AppDbContext _context;

        public UserTypeController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetUserTypes([FromQuery] PaginationParams? pagination = null)
        {
            var query = _context.UserTypes.AsQueryable();

            if (pagination != null && !string.IsNullOrWhiteSpace(pagination.Search))
            {
                var search = pagination.Search.Trim().ToLower();
                query = query.Where(u => u.UserTypeName.ToLower().Contains(search) ||
                                         (u.Description != null && u.Description.ToLower().Contains(search)));
            }

            var userTypes = await query
                .OrderBy(u => u.UserTypeID)
                .Select(u => new UserTypeResponseDto
                {
                    UserTypeID = u.UserTypeID,
                    UserTypeName = u.UserTypeName,
                    Description = u.Description
                })
                .ToListAsync();

            return Ok(new ApiResponse<IEnumerable<UserTypeResponseDto>>
            {
                Success = true,
                Message = "User types retrieved successfully.",
                Data = userTypes
            });
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetUserType(int id)
        {
            var userType = await _context.UserTypes.FindAsync(id);
            if (userType == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"UserType with ID {id} not found."
                });
            }

            return Ok(new ApiResponse<UserTypeResponseDto>
            {
                Success = true,
                Message = "User type retrieved successfully.",
                Data = new UserTypeResponseDto
                {
                    UserTypeID = userType.UserTypeID,
                    UserTypeName = userType.UserTypeName,
                    Description = userType.Description
                }
            });
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> PostUserType([FromBody] UserTypeCreateDto dto)
        {
            var name = dto.UserTypeName.Trim();
            var exists = await _context.UserTypes.AnyAsync(u => u.UserTypeName.ToLower() == name.ToLower());
            if (exists)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Duplicate entry detected.",
                    Errors = new List<string> { $"User type '{name}' already exists." }
                });
            }

            var userType = new UserType
            {
                UserTypeName = name,
                Description = dto.Description
            };

            _context.UserTypes.Add(userType);
            await _context.SaveChangesAsync();

            var responseDto = new UserTypeResponseDto
            {
                UserTypeID = userType.UserTypeID,
                UserTypeName = userType.UserTypeName,
                Description = userType.Description
            };

            return CreatedAtAction(nameof(GetUserType), new { id = userType.UserTypeID }, new ApiResponse<UserTypeResponseDto>
            {
                Success = true,
                Message = "User type created successfully.",
                Data = responseDto
            });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> PutUserType(int id, [FromBody] UserTypeUpdateDto dto)
        {
            var existingUserType = await _context.UserTypes.FindAsync(id);
            if (existingUserType == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"UserType with ID {id} not found."
                });
            }

            var name = dto.UserTypeName.Trim();
            var duplicate = await _context.UserTypes.AnyAsync(u => u.UserTypeID != id && u.UserTypeName.ToLower() == name.ToLower());
            if (duplicate)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Duplicate entry detected.",
                    Errors = new List<string> { $"Another user type '{name}' already exists." }
                });
            }

            existingUserType.UserTypeName = name;
            existingUserType.Description = dto.Description;

            await _context.SaveChangesAsync();
            return Ok(new ApiResponse<UserTypeResponseDto>
            {
                Success = true,
                Message = "User type updated successfully.",
                Data = new UserTypeResponseDto
                {
                    UserTypeID = existingUserType.UserTypeID,
                    UserTypeName = existingUserType.UserTypeName,
                    Description = existingUserType.Description
                }
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> DeleteUserType(int id)
        {
            var userType = await _context.UserTypes.FindAsync(id);
            if (userType == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"UserType with ID {id} not found."
                });
            }

            var isUsedInUsers = await _context.Users.AnyAsync(u => u.UserTypeID == id);
            if (isUsedInUsers)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Cannot delete user type.",
                    Errors = new List<string> { "This user type is currently in use by one or more users and cannot be deleted." }
                });
            }

            _context.UserTypes.Remove(userType);
            await _context.SaveChangesAsync();
            return Ok(new ApiResponse
            {
                Success = true,
                Message = "User type deleted successfully."
            });
        }
    }
}
