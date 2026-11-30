using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using StudentProjectManagementAPI.Data;

namespace StudentProjectManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin,Administrator,Super Admin")]
    public class SeedController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IWebHostEnvironment _environment;

        public SeedController(AppDbContext context, IWebHostEnvironment environment)
        {
            _context = context;
            _environment = environment;
        }

        [HttpPost]
        public async System.Threading.Tasks.Task<IActionResult> SeedSampleData()
        {
            if (!_environment.IsDevelopment()) return NotFound();
            try
            {
                await DbInitializer.SeedData(_context);
                return Ok(new
                {
                    message = "Sample data seeded successfully.",
                    roles = _context.Roles.Count(),
                    userTypes = _context.UserTypes.Count(),
                    users = _context.Users.Count(),
                    userRoles = _context.UserRoles.Count(),
                    projects = _context.ProjectMasters.Count(),
                    allocations = _context.ProjectAllocations.Count(),
                    taskStatuses = _context.TaskStatuses.Count(),
                    taskPriorities = _context.TaskPriorities.Count(),
                    tasks = _context.Tasks.Count()
                });
            }
            catch (System.Exception ex)
            {
                return StatusCode(500, new { error = "Failed to seed sample data", details = ex.Message });
            }
        }
    }
}
