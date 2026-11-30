using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using StudentProjectManagementAPI.Common;
using StudentProjectManagementAPI.Data;
using StudentProjectManagementAPI.DTOs;
using StudentProjectManagementAPI.Models;
using StudentProjectManagementAPI.Services;

namespace StudentProjectManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly ITokenService _tokenService;
        private readonly PasswordHasher<User> _passwordHasher = new();

        public AuthController(AppDbContext context, IConfiguration configuration, ITokenService tokenService)
        {
            _context = context;
            _configuration = configuration;
            _tokenService = tokenService;
        }

        [HttpPost("register")]
        [AllowAnonymous]
        public async Task<IActionResult> RegisterStudent([FromBody] RegisterStudentRequestDto dto)
        {
            var email = dto.Email.Trim().ToLowerInvariant();
            if (await _context.Users.AnyAsync(u => u.Email.ToLower() == email))
            {
                return Conflict(new ApiResponse<object> { Success = false, Message = "An account with that email already exists." });
            }

            var studentRole = await _context.Roles.FirstOrDefaultAsync(r => r.RoleName.ToLower().Contains("student"));
            var studentType = await _context.UserTypes.FirstOrDefaultAsync(t => t.UserTypeName.ToLower().Contains("undergraduate"))
                ?? await _context.UserTypes.FirstOrDefaultAsync();
            if (studentRole == null || studentType == null)
            {
                return StatusCode(StatusCodes.Status503ServiceUnavailable,
                    new ApiResponse<object> { Success = false, Message = "Student account setup is not available yet." });
            }

            var user = new User
            {
                FullName = dto.FullName.Trim(),
                Email = email,
                MobileNumber = dto.MobileNumber.Trim(),
                IsActive = true,
                RoleID = studentRole.RoleID,
                UserTypeID = studentType.UserTypeID
            };
            user.Password = _passwordHasher.HashPassword(user, dto.Password);
            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return StatusCode(StatusCodes.Status201Created, new ApiResponse<object>
            {
                Success = true,
                Message = "Student account created. Sign in with the email and password you registered."
            });
        }

        [HttpPost("login")]
        [AllowAnonymous]
        public async Task<IActionResult> Login([FromBody] LoginRequestDto dto)
        {
            var email = dto.Email.Trim().ToLower();
            var user = await _context.Users
                .Include(u => u.Role)
                .Include(u => u.UserType)
                .FirstOrDefaultAsync(u => u.Email.ToLower() == email);

            var passwordMatches = false;
            if (user != null)
            {
                if (user.Password.StartsWith("AQAAAA", StringComparison.Ordinal))
                {
                    var verification = _passwordHasher.VerifyHashedPassword(user, user.Password, dto.Password);
                    passwordMatches = verification != PasswordVerificationResult.Failed;
                    if (verification == PasswordVerificationResult.SuccessRehashNeeded)
                    {
                        user.Password = _passwordHasher.HashPassword(user, dto.Password);
                        await _context.SaveChangesAsync();
                    }
                }
                else if (string.Equals(user.Password, dto.Password, StringComparison.Ordinal))
                {
                    // Upgrade legacy plaintext records only when their exact password is supplied.
                    user.Password = _passwordHasher.HashPassword(user, dto.Password);
                    await _context.SaveChangesAsync();
                    passwordMatches = true;
                }
            }

            if (user == null || !passwordMatches)
            {
                return Unauthorized(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Invalid email or password.",
                    Errors = new List<string> { "The email or password you entered is incorrect." }
                });
            }

            if (!user.IsActive)
            {
                return Unauthorized(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Account is inactive.",
                    Errors = new List<string> { "Your account has been deactivated. Please contact an administrator." }
                });
            }

            var roleName = DashboardRoleMapper.Normalize(user.Role?.RoleName);
            if (string.IsNullOrEmpty(roleName))
                return Forbid();

            var tokenString = _tokenService.GenerateToken(user, roleName, out var expiresAt);

            var response = new LoginResponseDto
            {
                Token = tokenString,
                UserID = user.UserID,
                FullName = user.FullName,
                Email = user.Email,
                Role = roleName,
                RoleID = user.RoleID,
                ProfilePicturePath = user.ProfilePicturePath,
                ExpiresAt = expiresAt
            };

            return Ok(new ApiResponse<LoginResponseDto>
            {
                Success = true,
                Message = "Login successful.",
                Data = response
            });
        }

        [HttpGet("me")]
        [Authorize]
        public async Task<IActionResult> GetCurrentUser()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new ApiResponse<object>
                {
                    Success = false,
                    Message = "Invalid user token."
                });
            }

            var user = await _context.Users
                .Include(u => u.Role)
                .Include(u => u.UserType)
                .FirstOrDefaultAsync(u => u.UserID == userId);

            if (user == null)
            {
                return NotFound(new ApiResponse<object>
                {
                    Success = false,
                    Message = "User not found."
                });
            }

            if (!user.IsActive)
            {
                return Unauthorized(new ApiResponse<object> { Success = false, Message = "Account is inactive." });
            }

            var roleName = DashboardRoleMapper.Normalize(user.Role?.RoleName);
            if (string.IsNullOrEmpty(roleName)) return Forbid();

            var profile = new UserProfileDto
            {
                UserID = user.UserID,
                FullName = user.FullName,
                Email = user.Email,
                MobileNumber = user.MobileNumber,
                Role = roleName,
                RoleID = user.RoleID,
                UserType = user.UserType?.UserTypeName,
                ProfilePicturePath = user.ProfilePicturePath,
                IsActive = user.IsActive
            };

            return Ok(new ApiResponse<UserProfileDto>
            {
                Success = true,
                Message = "User profile retrieved successfully.",
                Data = profile
            });
        }

        [HttpPost("logout")]
        [Authorize]
        public IActionResult Logout()
        {
            return Ok(new ApiResponse
            {
                Success = true,
                Message = "Logged out successfully."
            });
        }
    }
}
