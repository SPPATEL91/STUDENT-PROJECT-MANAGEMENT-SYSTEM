using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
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
    [Authorize(Roles = "Admin,Administrator,Super Admin,Faculty")]
    public class UserController : ControllerBase
    {
        private static readonly PasswordHasher<User> PasswordHasher = new();
        private readonly AppDbContext _context;

        public UserController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> GetUsers([FromQuery] PaginationParams pagination, [FromQuery] int? roleId = null, [FromQuery] string? role = null, [FromQuery] bool? isActive = null)
        {
            var query = _context.Users
                .Include(u => u.Role)
                .Include(u => u.UserType)
                .AsQueryable();

            if (roleId.HasValue)
            {
                query = query.Where(u => u.RoleID == roleId.Value);
            }

            if (!string.IsNullOrWhiteSpace(role))
            {
                var roleTrim = role.Trim().ToLower();
                query = query.Where(u => u.Role != null && u.Role.RoleName.ToLower().Contains(roleTrim));
            }

            if (isActive.HasValue)
            {
                query = query.Where(u => u.IsActive == isActive.Value);
            }

            if (!string.IsNullOrWhiteSpace(pagination.Search))
            {
                var search = pagination.Search.Trim().ToLower();
                query = query.Where(u => u.FullName.ToLower().Contains(search) ||
                                         u.Email.ToLower().Contains(search) ||
                                         u.MobileNumber.Contains(search));
            }

            var isDescending = string.Equals(pagination.SortOrder, "desc", StringComparison.OrdinalIgnoreCase);
            query = pagination.SortBy?.ToLower() switch
            {
                "fullname" or "name" => isDescending ? query.OrderByDescending(u => u.FullName) : query.OrderBy(u => u.FullName),
                "email" => isDescending ? query.OrderByDescending(u => u.Email) : query.OrderBy(u => u.Email),
                "role" or "rolename" => isDescending ? query.OrderByDescending(u => u.Role != null ? u.Role.RoleName : "") : query.OrderBy(u => u.Role != null ? u.Role.RoleName : ""),
                "isactive" or "status" => isDescending ? query.OrderByDescending(u => u.IsActive) : query.OrderBy(u => u.IsActive),
                _ => isDescending ? query.OrderByDescending(u => u.UserID) : query.OrderBy(u => u.UserID)
            };

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((pagination.PageNumber - 1) * pagination.PageSize)
                .Take(pagination.PageSize)
                .Select(u => new UserResponseDto
                {
                    UserID = u.UserID,
                    FullName = u.FullName,
                    Email = u.Email,
                    MobileNumber = u.MobileNumber,
                    ProfilePicturePath = u.ProfilePicturePath,
                    IsActive = u.IsActive,
                    RoleID = u.RoleID,
                    RoleName = u.Role != null ? u.Role.RoleName : null,
                    UserTypeID = u.UserTypeID,
                    UserTypeName = u.UserType != null ? u.UserType.UserTypeName : null
                })
                .ToListAsync();

            var result = new PagedResult<UserResponseDto>(items, totalCount, pagination.PageNumber, pagination.PageSize);
            return Ok(new ApiResponse<PagedResult<UserResponseDto>>
            {
                Success = true,
                Message = "Users retrieved successfully.",
                Data = result
            });
        }

        [HttpGet("all")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _context.Users
                .Include(u => u.Role)
                .Include(u => u.UserType)
                .OrderBy(u => u.FullName)
                .Select(u => new UserResponseDto
                {
                    UserID = u.UserID,
                    FullName = u.FullName,
                    Email = u.Email,
                    MobileNumber = u.MobileNumber,
                    ProfilePicturePath = u.ProfilePicturePath,
                    IsActive = u.IsActive,
                    RoleID = u.RoleID,
                    RoleName = u.Role != null ? u.Role.RoleName : null,
                    UserTypeID = u.UserTypeID,
                    UserTypeName = u.UserType != null ? u.UserType.UserTypeName : null
                })
                .ToListAsync();

            return Ok(new ApiResponse<IEnumerable<UserResponseDto>>
            {
                Success = true,
                Message = "All users retrieved successfully.",
                Data = users
            });
        }

        [HttpGet("students")]
        public async Task<IActionResult> GetStudents()
        {
            var studentQuery = _context.Users
                .Include(u => u.Role)
                .Include(u => u.UserType)
                .Where(u => (u.Role != null && u.Role.RoleName.ToLower().Contains("student")) ||
                            (u.UserType != null && u.UserType.UserTypeName.ToLower().Contains("student")));
            if (User.IsInRole("Faculty"))
            {
                if (!int.TryParse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value, out var facultyId)) return Forbid();
                studentQuery = studentQuery.Where(student => _context.ProjectAllocations.Any(allocation => allocation.StudentID == student.UserID && allocation.FacultyID == facultyId));
            }
            var students = await studentQuery
                .OrderBy(u => u.FullName)
                .Select(u => new UserResponseDto
                {
                    UserID = u.UserID,
                    FullName = u.FullName,
                    Email = u.Email,
                    MobileNumber = u.MobileNumber,
                    ProfilePicturePath = u.ProfilePicturePath,
                    IsActive = u.IsActive,
                    RoleID = u.RoleID,
                    RoleName = u.Role != null ? u.Role.RoleName : "Student",
                    UserTypeID = u.UserTypeID,
                    UserTypeName = u.UserType != null ? u.UserType.UserTypeName : null
                })
                .ToListAsync();

            return Ok(new ApiResponse<IEnumerable<UserResponseDto>>
            {
                Success = true,
                Message = "Students retrieved successfully.",
                Data = students
            });
        }

        [HttpGet("faculty")]
        public async Task<IActionResult> GetFaculty()
        {
            var faculty = await _context.Users
                .Include(u => u.Role)
                .Include(u => u.UserType)
                .Where(u => (u.Role != null && (u.Role.RoleName.ToLower().Contains("faculty") || u.Role.RoleName.ToLower().Contains("guide") || u.Role.RoleName.ToLower().Contains("mentor") || u.Role.RoleName.ToLower().Contains("hod"))) ||
                            (u.UserType != null && (u.UserType.UserTypeName.ToLower().Contains("professor") || u.UserType.UserTypeName.ToLower().Contains("faculty"))))
                .OrderBy(u => u.FullName)
                .Select(u => new UserResponseDto
                {
                    UserID = u.UserID,
                    FullName = u.FullName,
                    Email = u.Email,
                    MobileNumber = u.MobileNumber,
                    ProfilePicturePath = u.ProfilePicturePath,
                    IsActive = u.IsActive,
                    RoleID = u.RoleID,
                    RoleName = u.Role != null ? u.Role.RoleName : "Faculty",
                    UserTypeID = u.UserTypeID,
                    UserTypeName = u.UserType != null ? u.UserType.UserTypeName : null
                })
                .ToListAsync();

            return Ok(new ApiResponse<IEnumerable<UserResponseDto>>
            {
                Success = true,
                Message = "Faculty retrieved successfully.",
                Data = faculty
            });
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetUser(int id)
        {
            var user = await _context.Users
                .Include(u => u.Role)
                .Include(u => u.UserType)
                .FirstOrDefaultAsync(u => u.UserID == id);

            if (user == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"User with ID {id} not found."
                });
            }

            if (User.IsInRole("Faculty"))
            {
                if (!int.TryParse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value, out var facultyId)) return Forbid();
                if (id != facultyId && !await _context.ProjectAllocations.AnyAsync(allocation => allocation.StudentID == id && allocation.FacultyID == facultyId))
                    return Forbid();
            }

            return Ok(new ApiResponse<UserResponseDto>
            {
                Success = true,
                Message = "User retrieved successfully.",
                Data = new UserResponseDto
                {
                    UserID = user.UserID,
                    FullName = user.FullName,
                    Email = user.Email,
                    MobileNumber = user.MobileNumber,
                    ProfilePicturePath = user.ProfilePicturePath,
                    IsActive = user.IsActive,
                    RoleID = user.RoleID,
                    RoleName = user.Role?.RoleName,
                    UserTypeID = user.UserTypeID,
                    UserTypeName = user.UserType?.UserTypeName
                }
            });
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> PostUser([FromBody] UserCreateDto dto)
        {
            var email = dto.Email.Trim().ToLower();
            var emailExists = await _context.Users.AnyAsync(u => u.Email.ToLower() == email);
            if (emailExists)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Duplicate entry detected.",
                    Errors = new List<string> { $"A user with email '{dto.Email}' already exists." }
                });
            }

            var roleExists = await _context.Roles.AnyAsync(r => r.RoleID == dto.RoleID);
            if (!roleExists)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"Role with ID {dto.RoleID} does not exist."
                });
            }

            var userTypeExists = await _context.UserTypes.AnyAsync(ut => ut.UserTypeID == dto.UserTypeID);
            if (!userTypeExists)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"UserType with ID {dto.UserTypeID} does not exist."
                });
            }

            var user = new User
            {
                FullName = dto.FullName.Trim(),
                Email = email,
                Password = string.Empty,
                MobileNumber = dto.MobileNumber.Trim(),
                ProfilePicturePath = dto.ProfilePicturePath,
                IsActive = dto.IsActive,
                RoleID = dto.RoleID,
                UserTypeID = dto.UserTypeID
            };

            user.Password = PasswordHasher.HashPassword(user, dto.Password);
            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            await _context.Entry(user).Reference(u => u.Role).LoadAsync();
            await _context.Entry(user).Reference(u => u.UserType).LoadAsync();

            var responseDto = new UserResponseDto
            {
                UserID = user.UserID,
                FullName = user.FullName,
                Email = user.Email,
                MobileNumber = user.MobileNumber,
                ProfilePicturePath = user.ProfilePicturePath,
                IsActive = user.IsActive,
                RoleID = user.RoleID,
                RoleName = user.Role?.RoleName,
                UserTypeID = user.UserTypeID,
                UserTypeName = user.UserType?.UserTypeName
            };

            return CreatedAtAction(nameof(GetUser), new { id = user.UserID }, new ApiResponse<UserResponseDto>
            {
                Success = true,
                Message = "User created successfully.",
                Data = responseDto
            });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> PutUser(int id, [FromBody] UserUpdateDto dto)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"User with ID {id} not found."
                });
            }

            var email = dto.Email.Trim().ToLower();
            var duplicateEmail = await _context.Users.AnyAsync(u => u.UserID != id && u.Email.ToLower() == email);
            if (duplicateEmail)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Duplicate entry detected.",
                    Errors = new List<string> { $"Another user with email '{dto.Email}' already exists." }
                });
            }

            var roleExists = await _context.Roles.AnyAsync(r => r.RoleID == dto.RoleID);
            if (!roleExists)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"Role with ID {dto.RoleID} does not exist."
                });
            }

            var userTypeExists = await _context.UserTypes.AnyAsync(ut => ut.UserTypeID == dto.UserTypeID);
            if (!userTypeExists)
            {
                return BadRequest(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"UserType with ID {dto.UserTypeID} does not exist."
                });
            }

            user.FullName = dto.FullName.Trim();
            user.Email = email;
            if (!string.IsNullOrWhiteSpace(dto.Password))
            {
                user.Password = PasswordHasher.HashPassword(user, dto.Password);
            }
            user.MobileNumber = dto.MobileNumber.Trim();
            user.ProfilePicturePath = dto.ProfilePicturePath;
            user.IsActive = dto.IsActive;
            user.RoleID = dto.RoleID;
            user.UserTypeID = dto.UserTypeID;

            await _context.SaveChangesAsync();

            await _context.Entry(user).Reference(u => u.Role).LoadAsync();
            await _context.Entry(user).Reference(u => u.UserType).LoadAsync();

            var responseDto = new UserResponseDto
            {
                UserID = user.UserID,
                FullName = user.FullName,
                Email = user.Email,
                MobileNumber = user.MobileNumber,
                ProfilePicturePath = user.ProfilePicturePath,
                IsActive = user.IsActive,
                RoleID = user.RoleID,
                RoleName = user.Role?.RoleName,
                UserTypeID = user.UserTypeID,
                UserTypeName = user.UserType?.UserTypeName
            };

            return Ok(new ApiResponse<UserResponseDto>
            {
                Success = true,
                Message = "User updated successfully.",
                Data = responseDto
            });
        }

        [HttpPatch("{id}/status")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> ToggleUserStatus(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"User with ID {id} not found."
                });
            }

            user.IsActive = !user.IsActive;
            await _context.SaveChangesAsync();

            return Ok(new ApiResponse<object>
            {
                Success = true,
                Message = $"User {(user.IsActive ? "activated" : "deactivated")} successfully.",
                Data = new { user.UserID, user.IsActive }
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,Administrator,Super Admin")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = $"User with ID {id} not found."
                });
            }

            var hasProjectAllocations = await _context.ProjectAllocations.AnyAsync(pa => pa.StudentID == id || pa.FacultyID == id);
            var hasUserRoles = await _context.UserRoles.AnyAsync(ur => ur.UserID == id);

            if (hasProjectAllocations || hasUserRoles)
            {
                // Soft delete by deactivating user to preserve relational integrity
                user.IsActive = false;
                await _context.SaveChangesAsync();

                return Ok(new ApiResponse
                {
                    Success = true,
                    Message = "User has related records and has been deactivated (soft-deleted) to preserve data integrity."
                });
            }

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return Ok(new ApiResponse
            {
                Success = true,
                Message = "User deleted successfully."
            });
        }
    }
}
