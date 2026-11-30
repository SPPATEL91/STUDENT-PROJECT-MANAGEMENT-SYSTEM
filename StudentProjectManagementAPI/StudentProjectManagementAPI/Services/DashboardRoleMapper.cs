namespace StudentProjectManagementAPI.Services
{
    public static class DashboardRoleMapper
    {
        public static string Normalize(string? roleName)
        {
            if (string.IsNullOrWhiteSpace(roleName)) return string.Empty;
            if (roleName.Contains("Admin", StringComparison.OrdinalIgnoreCase) ||
                roleName.Contains("Coordinator", StringComparison.OrdinalIgnoreCase) ||
                roleName.Contains("Head of Department", StringComparison.OrdinalIgnoreCase) ||
                roleName.Contains("Auditor", StringComparison.OrdinalIgnoreCase)) return "Admin";
            if (roleName.Contains("Faculty", StringComparison.OrdinalIgnoreCase) ||
                roleName.Contains("Guide", StringComparison.OrdinalIgnoreCase) ||
                roleName.Contains("Mentor", StringComparison.OrdinalIgnoreCase) ||
                roleName.Contains("Professor", StringComparison.OrdinalIgnoreCase) ||
                roleName.Contains("Teaching Assistant", StringComparison.OrdinalIgnoreCase) ||
                roleName.Contains("External Evaluator", StringComparison.OrdinalIgnoreCase) ||
                roleName.Contains("Lab In-Charge", StringComparison.OrdinalIgnoreCase)) return "Faculty";
            if (roleName.Contains("Student", StringComparison.OrdinalIgnoreCase)) return "Student";
            return string.Empty;
        }
    }
}
