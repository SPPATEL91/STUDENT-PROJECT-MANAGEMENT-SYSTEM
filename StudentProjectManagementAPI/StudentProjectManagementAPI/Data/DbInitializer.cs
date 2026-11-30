using Microsoft.EntityFrameworkCore;
using StudentProjectManagementAPI.Models;

namespace StudentProjectManagementAPI.Data
{
    public static class DbInitializer
    {
        public static async Task SeedAsync(IServiceProvider serviceProvider, bool includeDemoData, IConfiguration configuration)
        {
            using var scope = serviceProvider.CreateScope();
            var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

            if (includeDemoData)
                await context.Database.EnsureCreatedAsync();
            else
                await context.Database.MigrateAsync();
            await SeedData(context, includeDemoData);
            if (!includeDemoData) await EnsureProductionAdmin(context, configuration);
        }

        public static async Task SeedData(AppDbContext context, bool includeDemoData = true)
        {
            if (!await context.Roles.AnyAsync())
            {
                var roles = new List<Role>
                {
                    new Role { RoleName = "Super Admin", Description = "Full administrative access across entire system" },
                    new Role { RoleName = "System Administrator", Description = "Manages users, permissions, and system configurations" },
                    new Role { RoleName = "Faculty Guide", Description = "Mentors students, reviews milestones, and assigns project grades" },
                    new Role { RoleName = "Project Coordinator", Description = "Oversees project batches, schedules, and deliverables" },
                    new Role { RoleName = "Student", Description = "Undergraduate/postgraduate student working on assigned project" },
                    new Role { RoleName = "Head of Department (HOD)", Description = "Departmental project approvals, oversight, and final sign-offs" },
                    new Role { RoleName = "External Evaluator", Description = "Industry/external academic expert evaluating viva and submissions" },
                    new Role { RoleName = "Teaching Assistant", Description = "Assists faculty in task tracking, code review, and doubt resolution" },
                    new Role { RoleName = "Lab In-Charge", Description = "Manages lab hardware, software licenses, and cloud computing resources" },
                    new Role { RoleName = "Department Auditor", Description = "Quality assurance, accreditation records, and academic auditing" }
                };

                await context.Roles.AddRangeAsync(roles);
                await context.SaveChangesAsync();
            }

            if (!await context.UserTypes.AnyAsync())
            {
                var userTypes = new List<UserType>
                {
                    new UserType { UserTypeName = "Undergraduate Student", Description = "B.Tech / B.E. / BCA / B.Sc Final Year Student" },
                    new UserType { UserTypeName = "Postgraduate Student", Description = "M.Tech / M.E. / MCA / M.Sc Project Scholar" },
                    new UserType { UserTypeName = "Doctoral Candidate", Description = "PhD Research Scholar leading advanced research projects" },
                    new UserType { UserTypeName = "Assistant Professor", Description = "Academic faculty member guiding student capstones" },
                    new UserType { UserTypeName = "Associate Professor", Description = "Senior faculty guide and project evaluation committee member" },
                    new UserType { UserTypeName = "Professor", Description = "Lead academician and principal investigator" },
                    new UserType { UserTypeName = "Dean of Academics", Description = "Academic leadership and institution-level curriculum head" },
                    new UserType { UserTypeName = "Visiting Industry Expert", Description = "Corporate mentor guiding industrial-standard projects" },
                    new UserType { UserTypeName = "Research Fellow", Description = "Funded research fellow assisting capstone teams" },
                    new UserType { UserTypeName = "Technical Staff", Description = "Lab technician and software infrastructure administrator" }
                };

                await context.UserTypes.AddRangeAsync(userTypes);
                await context.SaveChangesAsync();
            }

            if (!includeDemoData) return;

            var dbRoles = await context.Roles.OrderBy(r => r.RoleID).ToListAsync();
            var dbUserTypes = await context.UserTypes.OrderBy(u => u.UserTypeID).ToListAsync();

            if (!await context.Users.AnyAsync())
            {
                var users = new List<User>
                {
                    new User
                    {
                        FullName = "Dr. Rajesh Kumar",
                        Email = "rajesh.kumar@university.edu",
                        Password = "Password@123",
                        MobileNumber = "+919876543201",
                        ProfilePicturePath = "/images/avatars/faculty1.jpg",
                        IsActive = true,
                        RoleID = dbRoles[2].RoleID,
                        UserTypeID = dbUserTypes[3].UserTypeID
                    },
                    new User
                    {
                        FullName = "Prof. Alan Turing",
                        Email = "alan.turing@university.edu",
                        Password = "Password@123",
                        MobileNumber = "+919876543202",
                        ProfilePicturePath = "/images/avatars/faculty2.jpg",
                        IsActive = true,
                        RoleID = dbRoles[5].RoleID,
                        UserTypeID = dbUserTypes[5].UserTypeID
                    },
                    new User
                    {
                        FullName = "Dr. Sarah Connor",
                        Email = "sarah.connor@university.edu",
                        Password = "Password@123",
                        MobileNumber = "+919876543203",
                        ProfilePicturePath = "/images/avatars/faculty3.jpg",
                        IsActive = true,
                        RoleID = dbRoles[3].RoleID,
                        UserTypeID = dbUserTypes[4].UserTypeID
                    },
                    new User
                    {
                        FullName = "Admin Administrator",
                        Email = "admin@spms.edu",
                        Password = "Password@123",
                        MobileNumber = "+919876543204",
                        ProfilePicturePath = "/images/avatars/admin.jpg",
                        IsActive = true,
                        RoleID = dbRoles[0].RoleID,
                        UserTypeID = dbUserTypes[9].UserTypeID
                    },
                    new User
                    {
                        FullName = "Dr. Meera Sharma",
                        Email = "meera.sharma@university.edu",
                        Password = "Password@123",
                        MobileNumber = "+919876543205",
                        ProfilePicturePath = "/images/avatars/faculty4.jpg",
                        IsActive = true,
                        RoleID = dbRoles[2].RoleID,
                        UserTypeID = dbUserTypes[3].UserTypeID
                    },
                    new User
                    {
                        FullName = "Alice Johnson",
                        Email = "alice.johnson@student.edu",
                        Password = "Password@123",
                        MobileNumber = "+919876543206",
                        ProfilePicturePath = "/images/avatars/student1.jpg",
                        IsActive = true,
                        RoleID = dbRoles[4].RoleID,
                        UserTypeID = dbUserTypes[0].UserTypeID
                    },
                    new User
                    {
                        FullName = "Bob Smith",
                        Email = "bob.smith@student.edu",
                        Password = "Password@123",
                        MobileNumber = "+919876543207",
                        ProfilePicturePath = "/images/avatars/student2.jpg",
                        IsActive = true,
                        RoleID = dbRoles[4].RoleID,
                        UserTypeID = dbUserTypes[0].UserTypeID
                    },
                    new User
                    {
                        FullName = "Charlie Brown",
                        Email = "charlie.brown@student.edu",
                        Password = "Password@123",
                        MobileNumber = "+919876543208",
                        ProfilePicturePath = "/images/avatars/student3.jpg",
                        IsActive = true,
                        RoleID = dbRoles[4].RoleID,
                        UserTypeID = dbUserTypes[1].UserTypeID
                    },
                    new User
                    {
                        FullName = "Divya Patel",
                        Email = "divya.patel@student.edu",
                        Password = "Password@123",
                        MobileNumber = "+919876543209",
                        ProfilePicturePath = "/images/avatars/student4.jpg",
                        IsActive = true,
                        RoleID = dbRoles[4].RoleID,
                        UserTypeID = dbUserTypes[0].UserTypeID
                    },
                    new User
                    {
                        FullName = "Ethan Hunt",
                        Email = "ethan.hunt@student.edu",
                        Password = "Password@123",
                        MobileNumber = "+919876543210",
                        ProfilePicturePath = "/images/avatars/student5.jpg",
                        IsActive = true,
                        RoleID = dbRoles[4].RoleID,
                        UserTypeID = dbUserTypes[2].UserTypeID
                    }
                };

                await context.Users.AddRangeAsync(users);
                await context.SaveChangesAsync();
            }

            await EnsureEvaluationUsers(context, dbRoles, dbUserTypes);

            var dbUsers = await context.Users.OrderBy(u => u.UserID).ToListAsync();

            if (!await context.UserRoles.AnyAsync())
            {
                var userRoles = new List<UserRole>
                {
                    new UserRole { UserID = dbUsers[0].UserID, RoleID = dbRoles[2].RoleID },
                    new UserRole { UserID = dbUsers[1].UserID, RoleID = dbRoles[5].RoleID },
                    new UserRole { UserID = dbUsers[2].UserID, RoleID = dbRoles[3].RoleID },
                    new UserRole { UserID = dbUsers[3].UserID, RoleID = dbRoles[0].RoleID },
                    new UserRole { UserID = dbUsers[4].UserID, RoleID = dbRoles[2].RoleID },
                    new UserRole { UserID = dbUsers[5].UserID, RoleID = dbRoles[4].RoleID },
                    new UserRole { UserID = dbUsers[6].UserID, RoleID = dbRoles[4].RoleID },
                    new UserRole { UserID = dbUsers[7].UserID, RoleID = dbRoles[4].RoleID },
                    new UserRole { UserID = dbUsers[8].UserID, RoleID = dbRoles[4].RoleID },
                    new UserRole { UserID = dbUsers[9].UserID, RoleID = dbRoles[4].RoleID }
                };

                await context.UserRoles.AddRangeAsync(userRoles);
                await context.SaveChangesAsync();
            }

            if (!await context.ProjectMasters.AnyAsync())
            {
                var projects = new List<ProjectMaster>
                {
                    new ProjectMaster
                    {
                        ProjectTitle = "AI-Driven Smart Attendance & Classroom Analytics",
                        Description = "Facial recognition and edge computer vision system for contactless automated student attendance and engagement scoring."
                    },
                    new ProjectMaster
                    {
                        ProjectTitle = "Blockchain-Based Academic Credential Verification",
                        Description = "Decentralized immutable ledger for storing and verifying university degrees, transcripts, and course certifications."
                    },
                    new ProjectMaster
                    {
                        ProjectTitle = "IoT Smart Campus Energy Monitoring & Sustainability",
                        Description = "Sensor network and real-time dashboard optimizing electricity, water, and HVAC resource allocation across campus buildings."
                    },
                    new ProjectMaster
                    {
                        ProjectTitle = "Student Project & Capstone Management System",
                        Description = "Comprehensive web platform for tracking milestones, task allocation, grading, and document submissions."
                    },
                    new ProjectMaster
                    {
                        ProjectTitle = "Autonomous Campus Delivery Drone Navigation",
                        Description = "ROS-based path planning, obstacle avoidance, and telemetry monitoring for autonomous small-package campus delivery."
                    },
                    new ProjectMaster
                    {
                        ProjectTitle = "Telemedicine & Electronic Health Record Platform",
                        Description = "Secure HIPAA-compliant healthcare application featuring video consultations, smart prescription, and diagnostic analytics."
                    },
                    new ProjectMaster
                    {
                        ProjectTitle = "Cyber Threat Detection Using Graph Neural Networks",
                        Description = "Intrusion detection system analyzing network graph topology to detect APT attacks, ransomware, and anomaly propagation."
                    },
                    new ProjectMaster
                    {
                        ProjectTitle = "Augmented Reality Interactive Campus Orientation Guide",
                        Description = "Mobile AR application guiding new students with 3D wayfinding, building history, and live event overlays."
                    },
                    new ProjectMaster
                    {
                        ProjectTitle = "Supply Chain Predictive Demand & Dynamic Pricing Engine",
                        Description = "Machine learning system forecasting retail demand surges, supply chain bottlenecks, and algorithmic pricing strategies."
                    },
                    new ProjectMaster
                    {
                        ProjectTitle = "Automated Code Review, Static Analysis & Vulnerability Scanner",
                        Description = "Developer tooling platform analyzing pull requests for OWASP vulnerabilities, style compliance, and performance regressions."
                    }
                };

                await context.ProjectMasters.AddRangeAsync(projects);
                await context.SaveChangesAsync();
            }

            var dbProjects = await context.ProjectMasters.OrderBy(p => p.ProjectID).ToListAsync();

            if (!await context.ProjectAllocations.AnyAsync())
            {
                var allocations = new List<ProjectAllocation>
                {
                    new ProjectAllocation
                    {
                        ProjectID = dbProjects[0].ProjectID,
                        StudentID = dbUsers[5].UserID,
                        FacultyID = dbUsers[0].UserID,
                        AssignedDate = DateTime.UtcNow.AddMonths(-5),
                        ProjectStartDate = DateTime.UtcNow.AddMonths(-5).AddDays(5),
                        ProjectEndDate = DateTime.UtcNow.AddMonths(1),
                        TotalTasksGiven = 12,
                        TotalCompletedTasks = 10,
                        ProgressPercentage = 83.33m,
                        OverAllGrade = "A"
                    },
                    new ProjectAllocation
                    {
                        ProjectID = dbProjects[1].ProjectID,
                        StudentID = dbUsers[6].UserID,
                        FacultyID = dbUsers[1].UserID,
                        AssignedDate = DateTime.UtcNow.AddMonths(-4),
                        ProjectStartDate = DateTime.UtcNow.AddMonths(-4).AddDays(3),
                        ProjectEndDate = DateTime.UtcNow.AddMonths(2),
                        TotalTasksGiven = 10,
                        TotalCompletedTasks = 7,
                        ProgressPercentage = 70.00m,
                        OverAllGrade = "B"
                    },
                    new ProjectAllocation
                    {
                        ProjectID = dbProjects[2].ProjectID,
                        StudentID = dbUsers[7].UserID,
                        FacultyID = dbUsers[2].UserID,
                        AssignedDate = DateTime.UtcNow.AddMonths(-3),
                        ProjectStartDate = DateTime.UtcNow.AddMonths(-3).AddDays(2),
                        ProjectEndDate = DateTime.UtcNow.AddMonths(3),
                        TotalTasksGiven = 15,
                        TotalCompletedTasks = 12,
                        ProgressPercentage = 80.00m,
                        OverAllGrade = "A"
                    },
                    new ProjectAllocation
                    {
                        ProjectID = dbProjects[3].ProjectID,
                        StudentID = dbUsers[8].UserID,
                        FacultyID = dbUsers[4].UserID,
                        AssignedDate = DateTime.UtcNow.AddMonths(-6),
                        ProjectStartDate = DateTime.UtcNow.AddMonths(-6).AddDays(7),
                        ProjectEndDate = DateTime.UtcNow.AddMonths(-1),
                        TotalTasksGiven = 14,
                        TotalCompletedTasks = 14,
                        ProgressPercentage = 100.00m,
                        OverAllGrade = "O"
                    },
                    new ProjectAllocation
                    {
                        ProjectID = dbProjects[4].ProjectID,
                        StudentID = dbUsers[9].UserID,
                        FacultyID = dbUsers[0].UserID,
                        AssignedDate = DateTime.UtcNow.AddMonths(-2),
                        ProjectStartDate = DateTime.UtcNow.AddMonths(-2).AddDays(4),
                        ProjectEndDate = DateTime.UtcNow.AddMonths(4),
                        TotalTasksGiven = 8,
                        TotalCompletedTasks = 4,
                        ProgressPercentage = 50.00m,
                        OverAllGrade = "B"
                    },
                    new ProjectAllocation
                    {
                        ProjectID = dbProjects[5].ProjectID,
                        StudentID = dbUsers[5].UserID,
                        FacultyID = dbUsers[4].UserID,
                        AssignedDate = DateTime.UtcNow.AddMonths(-4),
                        ProjectStartDate = DateTime.UtcNow.AddMonths(-4).AddDays(2),
                        ProjectEndDate = DateTime.UtcNow.AddMonths(2),
                        TotalTasksGiven = 10,
                        TotalCompletedTasks = 6,
                        ProgressPercentage = 60.00m,
                        OverAllGrade = "B"
                    },
                    new ProjectAllocation
                    {
                        ProjectID = dbProjects[6].ProjectID,
                        StudentID = dbUsers[6].UserID,
                        FacultyID = dbUsers[1].UserID,
                        AssignedDate = DateTime.UtcNow.AddMonths(-5),
                        ProjectStartDate = DateTime.UtcNow.AddMonths(-5).AddDays(5),
                        ProjectEndDate = DateTime.UtcNow.AddMonths(1),
                        TotalTasksGiven = 12,
                        TotalCompletedTasks = 11,
                        ProgressPercentage = 91.66m,
                        OverAllGrade = "O"
                    },
                    new ProjectAllocation
                    {
                        ProjectID = dbProjects[7].ProjectID,
                        StudentID = dbUsers[7].UserID,
                        FacultyID = dbUsers[2].UserID,
                        AssignedDate = DateTime.UtcNow.AddMonths(-3),
                        ProjectStartDate = DateTime.UtcNow.AddMonths(-3).AddDays(1),
                        ProjectEndDate = DateTime.UtcNow.AddMonths(3),
                        TotalTasksGiven = 9,
                        TotalCompletedTasks = 5,
                        ProgressPercentage = 55.55m,
                        OverAllGrade = "C"
                    },
                    new ProjectAllocation
                    {
                        ProjectID = dbProjects[8].ProjectID,
                        StudentID = dbUsers[8].UserID,
                        FacultyID = dbUsers[0].UserID,
                        AssignedDate = DateTime.UtcNow.AddMonths(-2),
                        ProjectStartDate = DateTime.UtcNow.AddMonths(-2).AddDays(3),
                        ProjectEndDate = DateTime.UtcNow.AddMonths(4),
                        TotalTasksGiven = 8,
                        TotalCompletedTasks = 3,
                        ProgressPercentage = 37.50m,
                        OverAllGrade = "C"
                    },
                    new ProjectAllocation
                    {
                        ProjectID = dbProjects[9].ProjectID,
                        StudentID = dbUsers[9].UserID,
                        FacultyID = dbUsers[4].UserID,
                        AssignedDate = DateTime.UtcNow.AddMonths(-6),
                        ProjectStartDate = DateTime.UtcNow.AddMonths(-6).AddDays(5),
                        ProjectEndDate = DateTime.UtcNow.AddMonths(-1),
                        TotalTasksGiven = 15,
                        TotalCompletedTasks = 15,
                        ProgressPercentage = 100.00m,
                        OverAllGrade = "O"
                    }
                };

                await context.ProjectAllocations.AddRangeAsync(allocations);
                await context.SaveChangesAsync();
            }

            var dbAllocations = await context.ProjectAllocations.OrderBy(a => a.ProjectAllocationID).ToListAsync();

            if (!await context.TaskStatuses.AnyAsync())
            {
                var statuses = new List<SPMTaskStatus>
                {
                    new SPMTaskStatus { TaskStatusName = "Backlog", TaskStatusCssClass = "badge-secondary" },
                    new SPMTaskStatus { TaskStatusName = "To Do", TaskStatusCssClass = "badge-light" },
                    new SPMTaskStatus { TaskStatusName = "In Progress", TaskStatusCssClass = "badge-primary" },
                    new SPMTaskStatus { TaskStatusName = "Under Review", TaskStatusCssClass = "badge-info" },
                    new SPMTaskStatus { TaskStatusName = "Needs Revision", TaskStatusCssClass = "badge-warning" },
                    new SPMTaskStatus { TaskStatusName = "Blocked", TaskStatusCssClass = "badge-danger" },
                    new SPMTaskStatus { TaskStatusName = "Testing", TaskStatusCssClass = "badge-dark" },
                    new SPMTaskStatus { TaskStatusName = "Completed", TaskStatusCssClass = "badge-success" },
                    new SPMTaskStatus { TaskStatusName = "Approved", TaskStatusCssClass = "badge-success-dark" },
                    new SPMTaskStatus { TaskStatusName = "Archived", TaskStatusCssClass = "badge-muted" }
                };

                await context.TaskStatuses.AddRangeAsync(statuses);
                await context.SaveChangesAsync();
            }

            var dbStatuses = await context.TaskStatuses.OrderBy(s => s.TaskStatusID).ToListAsync();

            if (!await context.TaskPriorities.AnyAsync())
            {
                var priorities = new List<SPMTaskPriority>
                {
                    new SPMTaskPriority { TaskPriorityName = "Critical", TaskPriorityCssClass = "priority-critical" },
                    new SPMTaskPriority { TaskPriorityName = "Urgent", TaskPriorityCssClass = "priority-urgent" },
                    new SPMTaskPriority { TaskPriorityName = "High", TaskPriorityCssClass = "priority-high" },
                    new SPMTaskPriority { TaskPriorityName = "Above Normal", TaskPriorityCssClass = "priority-above-normal" },
                    new SPMTaskPriority { TaskPriorityName = "Normal", TaskPriorityCssClass = "priority-normal" },
                    new SPMTaskPriority { TaskPriorityName = "Medium", TaskPriorityCssClass = "priority-medium" },
                    new SPMTaskPriority { TaskPriorityName = "Below Normal", TaskPriorityCssClass = "priority-below-normal" },
                    new SPMTaskPriority { TaskPriorityName = "Low", TaskPriorityCssClass = "priority-low" },
                    new SPMTaskPriority { TaskPriorityName = "Very Low", TaskPriorityCssClass = "priority-very-low" },
                    new SPMTaskPriority { TaskPriorityName = "Optional", TaskPriorityCssClass = "priority-optional" }
                };

                await context.TaskPriorities.AddRangeAsync(priorities);
                await context.SaveChangesAsync();
            }

            var dbPriorities = await context.TaskPriorities.OrderBy(p => p.TaskPriorityID).ToListAsync();

            if (!await context.Tasks.AnyAsync())
            {
                var tasks = new List<SPMTask>
                {
                    new SPMTask
                    {
                        ProjectAllocationID = dbAllocations[0].ProjectAllocationID,
                        TaskStatusID = dbStatuses[7].TaskStatusID,
                        TaskPriorityID = dbPriorities[2].TaskPriorityID,
                        TaskTitle = "System Architecture & Database Schema Design",
                        TaskDescription = "Draft entity-relationship diagram, normalization specs, and system architecture blueprint.",
                        AssignedScore = 100.00m,
                        EarnedScore = 95.00m,
                        ProgressPercentage = 100.00m,
                        TaskAssignedDate = DateTime.UtcNow.AddMonths(-4),
                        TaskStartDate = DateTime.UtcNow.AddMonths(-4).AddDays(1),
                        TaskDueDate = DateTime.UtcNow.AddMonths(-4).AddDays(14),
                        TaskCompletedDate = DateTime.UtcNow.AddMonths(-4).AddDays(12),
                        NextFollowUpDate = null,
                        FacultyRemarks = "Clean database schema with proper indices and normalization.",
                        StudentRemarks = "Completed ER diagram and migration scripts."
                    },
                    new SPMTask
                    {
                        ProjectAllocationID = dbAllocations[1].ProjectAllocationID,
                        TaskStatusID = dbStatuses[2].TaskStatusID,
                        TaskPriorityID = dbPriorities[0].TaskPriorityID,
                        TaskTitle = "Smart Contract Implementation & Gas Optimization",
                        TaskDescription = "Develop Solidity smart contracts for decentralized credential issuance with zero-knowledge proofs.",
                        AssignedScore = 100.00m,
                        EarnedScore = 75.00m,
                        ProgressPercentage = 75.00m,
                        TaskAssignedDate = DateTime.UtcNow.AddMonths(-3),
                        TaskStartDate = DateTime.UtcNow.AddMonths(-3).AddDays(2),
                        TaskDueDate = DateTime.UtcNow.AddDays(10),
                        TaskCompletedDate = null,
                        NextFollowUpDate = DateTime.UtcNow.AddDays(3),
                        FacultyRemarks = "Ensure comprehensive unit tests for reentrancy attack vectors.",
                        StudentRemarks = "Completed contract deployment to testnet; working on audit."
                    },
                    new SPMTask
                    {
                        ProjectAllocationID = dbAllocations[2].ProjectAllocationID,
                        TaskStatusID = dbStatuses[6].TaskStatusID,
                        TaskPriorityID = dbPriorities[1].TaskPriorityID,
                        TaskTitle = "IoT Sensor Node Calibration & MQTT Gateway Setup",
                        TaskDescription = "Integrate ESP32 sensor nodes with temperature/power meters and configure MQTT broker.",
                        AssignedScore = 100.00m,
                        EarnedScore = 88.00m,
                        ProgressPercentage = 90.00m,
                        TaskAssignedDate = DateTime.UtcNow.AddMonths(-2),
                        TaskStartDate = DateTime.UtcNow.AddMonths(-2).AddDays(2),
                        TaskDueDate = DateTime.UtcNow.AddDays(5),
                        TaskCompletedDate = null,
                        NextFollowUpDate = DateTime.UtcNow.AddDays(2),
                        FacultyRemarks = "Good data throughput. Measure packet loss in noisy campus environments.",
                        StudentRemarks = "Calibrated 8 node sensors across engineering wing."
                    },
                    new SPMTask
                    {
                        ProjectAllocationID = dbAllocations[3].ProjectAllocationID,
                        TaskStatusID = dbStatuses[8].TaskStatusID,
                        TaskPriorityID = dbPriorities[4].TaskPriorityID,
                        TaskTitle = "RESTful API Controllers & Swagger Documentation",
                        TaskDescription = "Build CRUD endpoints for project allocations, tasks, priorities, and roles with full DTO mappings.",
                        AssignedScore = 100.00m,
                        EarnedScore = 100.00m,
                        ProgressPercentage = 100.00m,
                        TaskAssignedDate = DateTime.UtcNow.AddMonths(-5),
                        TaskStartDate = DateTime.UtcNow.AddMonths(-5).AddDays(1),
                        TaskDueDate = DateTime.UtcNow.AddMonths(-4),
                        TaskCompletedDate = DateTime.UtcNow.AddMonths(-4).AddDays(-2),
                        NextFollowUpDate = null,
                        FacultyRemarks = "Outstanding code quality, robust validation and clear API schema.",
                        StudentRemarks = "All unit tests passed and endpoints documented in Swagger/Scalar."
                    },
                    new SPMTask
                    {
                        ProjectAllocationID = dbAllocations[4].ProjectAllocationID,
                        TaskStatusID = dbStatuses[2].TaskStatusID,
                        TaskPriorityID = dbPriorities[2].TaskPriorityID,
                        TaskTitle = "Drone Flight Path Planning & Collision Avoidance Algorithm",
                        TaskDescription = "Implement A* and D* Lite algorithms for dynamic waypoint navigation around obstacles.",
                        AssignedScore = 100.00m,
                        EarnedScore = 60.00m,
                        ProgressPercentage = 60.00m,
                        TaskAssignedDate = DateTime.UtcNow.AddMonths(-1),
                        TaskStartDate = DateTime.UtcNow.AddMonths(-1).AddDays(3),
                        TaskDueDate = DateTime.UtcNow.AddDays(20),
                        TaskCompletedDate = null,
                        NextFollowUpDate = DateTime.UtcNow.AddDays(5),
                        FacultyRemarks = "Check real-time latency under simulated wind disturbance.",
                        StudentRemarks = "Simulation in Gazebo is functional; preparing physical drone test."
                    },
                    new SPMTask
                    {
                        ProjectAllocationID = dbAllocations[5].ProjectAllocationID,
                        TaskStatusID = dbStatuses[3].TaskStatusID,
                        TaskPriorityID = dbPriorities[3].TaskPriorityID,
                        TaskTitle = "WebRTC Video Consultation & End-to-End Encryption",
                        TaskDescription = "Implement secure peer-to-peer audio/video streaming with WebSockets signaling and token auth.",
                        AssignedScore = 100.00m,
                        EarnedScore = 80.00m,
                        ProgressPercentage = 85.00m,
                        TaskAssignedDate = DateTime.UtcNow.AddMonths(-3),
                        TaskStartDate = DateTime.UtcNow.AddMonths(-3).AddDays(2),
                        TaskDueDate = DateTime.UtcNow.AddDays(7),
                        TaskCompletedDate = null,
                        NextFollowUpDate = DateTime.UtcNow.AddDays(2),
                        FacultyRemarks = "Reviewing signaling server failover mechanisms.",
                        StudentRemarks = "Implemented TURN/STUN server fallbacks."
                    },
                    new SPMTask
                    {
                        ProjectAllocationID = dbAllocations[6].ProjectAllocationID,
                        TaskStatusID = dbStatuses[7].TaskStatusID,
                        TaskPriorityID = dbPriorities[0].TaskPriorityID,
                        TaskTitle = "Graph Convolutional Network Model Training & Evaluation",
                        TaskDescription = "Train PyTorch Geometric GCN on CIC-IDS2017 dataset for anomaly detection and graph classification.",
                        AssignedScore = 100.00m,
                        EarnedScore = 96.00m,
                        ProgressPercentage = 100.00m,
                        TaskAssignedDate = DateTime.UtcNow.AddMonths(-4),
                        TaskStartDate = DateTime.UtcNow.AddMonths(-4).AddDays(3),
                        TaskDueDate = DateTime.UtcNow.AddMonths(-3),
                        TaskCompletedDate = DateTime.UtcNow.AddMonths(-3).AddDays(-1),
                        NextFollowUpDate = null,
                        FacultyRemarks = "98.4% detection accuracy achieved with low false positive rate.",
                        StudentRemarks = "Model exported to ONNX format for real-time inference pipeline."
                    },
                    new SPMTask
                    {
                        ProjectAllocationID = dbAllocations[7].ProjectAllocationID,
                        TaskStatusID = dbStatuses[4].TaskStatusID,
                        TaskPriorityID = dbPriorities[5].TaskPriorityID,
                        TaskTitle = "AR 3D Model Optimization & Texture Baking",
                        TaskDescription = "Reduce polygon count and bake realistic PBR textures for mobile AR rendering at 60 FPS.",
                        AssignedScore = 100.00m,
                        EarnedScore = 55.00m,
                        ProgressPercentage = 55.00m,
                        TaskAssignedDate = DateTime.UtcNow.AddMonths(-2),
                        TaskStartDate = DateTime.UtcNow.AddMonths(-2).AddDays(2),
                        TaskDueDate = DateTime.UtcNow.AddDays(12),
                        TaskCompletedDate = null,
                        NextFollowUpDate = DateTime.UtcNow.AddDays(4),
                        FacultyRemarks = "Polygon count on library building exceeds mobile GPU memory budget.",
                        StudentRemarks = "Applying mesh decimation and normal map baking in Blender."
                    },
                    new SPMTask
                    {
                        ProjectAllocationID = dbAllocations[8].ProjectAllocationID,
                        TaskStatusID = dbStatuses[1].TaskStatusID,
                        TaskPriorityID = dbPriorities[7].TaskPriorityID,
                        TaskTitle = "Time-Series Forecasting Model with XGBoost & Prophet",
                        TaskDescription = "Train predictive models on 5-year sales dataset to forecast demand spikes and warehouse stockouts.",
                        AssignedScore = 100.00m,
                        EarnedScore = null,
                        ProgressPercentage = 20.00m,
                        TaskAssignedDate = DateTime.UtcNow.AddMonths(-1),
                        TaskStartDate = DateTime.UtcNow.AddDays(-5),
                        TaskDueDate = DateTime.UtcNow.AddDays(25),
                        TaskCompletedDate = null,
                        NextFollowUpDate = DateTime.UtcNow.AddDays(7),
                        FacultyRemarks = "Ensure seasonal decomposition is applied before feature engineering.",
                        StudentRemarks = "Gathered cleaned historical CSV datasets."
                    },
                    new SPMTask
                    {
                        ProjectAllocationID = dbAllocations[9].ProjectAllocationID,
                        TaskStatusID = dbStatuses[8].TaskStatusID,
                        TaskPriorityID = dbPriorities[0].TaskPriorityID,
                        TaskTitle = "AST Parser & Security Vulnerability Rule Engine",
                        TaskDescription = "Develop Roslyn / Tree-Sitter AST visitors detecting SQL injection, hardcoded secrets, and XSS.",
                        AssignedScore = 100.00m,
                        EarnedScore = 100.00m,
                        ProgressPercentage = 100.00m,
                        TaskAssignedDate = DateTime.UtcNow.AddMonths(-5),
                        TaskStartDate = DateTime.UtcNow.AddMonths(-5).AddDays(2),
                        TaskDueDate = DateTime.UtcNow.AddMonths(-4),
                        TaskCompletedDate = DateTime.UtcNow.AddMonths(-4),
                        NextFollowUpDate = null,
                        FacultyRemarks = "Exceptional rule coverage with zero false negatives on benchmark test cases.",
                        StudentRemarks = "Published rule set with 45 distinct security and quality detectors."
                    }
                };

                await context.Tasks.AddRangeAsync(tasks);
                await context.SaveChangesAsync();
            }
        }

        private static async Task EnsureProductionAdmin(AppDbContext context, IConfiguration configuration)
        {
            var adminRoles = await context.Roles
                .Where(role => role.RoleName.ToLower().Contains("admin"))
                .ToListAsync();
            var adminRoleIds = adminRoles.Select(role => role.RoleID).ToList();
            if (await context.Users.AnyAsync(user => adminRoleIds.Contains(user.RoleID))) return;

            var email = configuration["BootstrapAdmin:Email"]?.Trim().ToLowerInvariant();
            var password = configuration["BootstrapAdmin:Password"];
            var fullName = configuration["BootstrapAdmin:FullName"]?.Trim();
            var mobileNumber = configuration["BootstrapAdmin:MobileNumber"]?.Trim();
            var role = adminRoles.FirstOrDefault(role => role.RoleName.Contains("Super Admin", StringComparison.OrdinalIgnoreCase))
                ?? adminRoles.FirstOrDefault();
            var userType = await context.UserTypes.FirstOrDefaultAsync();

            if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password) || password.Length < 10 ||
                string.IsNullOrWhiteSpace(fullName) || string.IsNullOrWhiteSpace(mobileNumber) || role == null || userType == null)
            {
                throw new InvalidOperationException(
                    "No production admin exists. Configure BootstrapAdmin:Email, BootstrapAdmin:Password (10+ characters), BootstrapAdmin:FullName, and BootstrapAdmin:MobileNumber before starting the production API.");
            }

            var admin = new User
            {
                FullName = fullName,
                Email = email,
                MobileNumber = mobileNumber,
                IsActive = true,
                RoleID = role.RoleID,
                UserTypeID = userType.UserTypeID
            };
            admin.Password = new Microsoft.AspNetCore.Identity.PasswordHasher<User>().HashPassword(admin, password);
            context.Users.Add(admin);
            await context.SaveChangesAsync();
        }

        private static async Task EnsureEvaluationUsers(AppDbContext context, List<Role> roles, List<UserType> userTypes)
        {
            var adminRole = roles.FirstOrDefault(r => r.RoleName.Contains("Admin", StringComparison.OrdinalIgnoreCase)) ?? roles.First();
            var facultyRole = roles.FirstOrDefault(r => r.RoleName.Contains("Faculty", StringComparison.OrdinalIgnoreCase) ||
                                                        r.RoleName.Contains("Guide", StringComparison.OrdinalIgnoreCase)) ?? roles.First();
            var studentRole = roles.FirstOrDefault(r => r.RoleName.Contains("Student", StringComparison.OrdinalIgnoreCase)) ?? roles.First();

            var adminType = userTypes.FirstOrDefault(u => u.UserTypeName.Contains("Technical", StringComparison.OrdinalIgnoreCase)) ?? userTypes.First();
            var facultyType = userTypes.FirstOrDefault(u => u.UserTypeName.Contains("Professor", StringComparison.OrdinalIgnoreCase) ||
                                                            u.UserTypeName.Contains("Faculty", StringComparison.OrdinalIgnoreCase)) ?? userTypes.First();
            var studentType = userTypes.FirstOrDefault(u => u.UserTypeName.Contains("Student", StringComparison.OrdinalIgnoreCase)) ?? userTypes.First();

            await UpsertEvaluationUser(context, "Admin User", "admin@spms.com", "Admin@123", "+919999900001", "/images/users/admin.jpg", adminRole.RoleID, adminType.UserTypeID);
            await UpsertEvaluationUser(context, "Rajesh Patel", "rajesh@spms.com", "Faculty@123", "+919999900002", "/images/users/faculty.jpg", facultyRole.RoleID, facultyType.UserTypeID);
            await UpsertEvaluationUser(context, "Rahul Mehta", "rahul@spms.com", "Student@123", "+919999900003", "/images/users/student.jpg", studentRole.RoleID, studentType.UserTypeID);
        }

        private static async Task UpsertEvaluationUser(
            AppDbContext context,
            string fullName,
            string email,
            string password,
            string mobileNumber,
            string profilePicturePath,
            int roleId,
            int userTypeId)
        {
            var normalizedEmail = email.Trim().ToLower();
            var user = await context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == normalizedEmail);

            if (user == null)
            {
                user = new User
                {
                    Email = normalizedEmail
                };
                context.Users.Add(user);
            }

            user.FullName = fullName;
            user.Password = password;
            user.MobileNumber = mobileNumber;
            user.ProfilePicturePath = profilePicturePath;
            user.IsActive = true;
            user.RoleID = roleId;
            user.UserTypeID = userTypeId;

            await context.SaveChangesAsync();

            var hasUserRole = await context.UserRoles.AnyAsync(ur => ur.UserID == user.UserID && ur.RoleID == roleId);
            if (!hasUserRole)
            {
                context.UserRoles.Add(new UserRole
                {
                    UserID = user.UserID,
                    RoleID = roleId
                });
                await context.SaveChangesAsync();
            }
        }
    }
}
