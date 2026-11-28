using System;
using StudentProjectManagementAPI.Models;

namespace StudentProjectManagementAPI.Services
{
    public interface ITokenService
    {
        string GenerateToken(User user, string roleName, out DateTime expiresAt);
        string GenerateToken(User user, string roleName);
    }
}
