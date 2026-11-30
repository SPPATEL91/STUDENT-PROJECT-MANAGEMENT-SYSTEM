using System.Text;
using FluentValidation;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Scalar.AspNetCore;
using StudentProjectManagementAPI.Data;
using StudentProjectManagementAPI.Filters;
using StudentProjectManagementAPI.Services;

namespace StudentProjectManagementAPI
{
    public class Program
    {
        public static async Task Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Match the React development API URL locally while respecting the hosting
            // platform's assigned port in production.
            var platformPort = Environment.GetEnvironmentVariable("PORT");
            if (!string.IsNullOrWhiteSpace(platformPort))
            {
                builder.WebHost.UseUrls($"http://0.0.0.0:{platformPort}");
            }
            else if (builder.Environment.IsProduction())
            {
                builder.WebHost.UseUrls("http://0.0.0.0:8080");
            }
            else
            {
                builder.WebHost.UseUrls("http://localhost:5054");
            }

            builder.Logging.ClearProviders();
            builder.Logging.AddConsole();

            // 1. Database Context
            var databaseProvider = builder.Configuration["Database:Provider"] ?? "Sqlite";
            var sqlServerConnection = builder.Configuration.GetConnectionString("DefaultConnection");
            if (builder.Environment.IsProduction() &&
                (!databaseProvider.Equals("SqlServer", StringComparison.OrdinalIgnoreCase) || string.IsNullOrWhiteSpace(sqlServerConnection)))
            {
                throw new InvalidOperationException(
                    "Production requires a durable database. Configure Database__Provider=SqlServer and ConnectionStrings__DefaultConnection.");
            }
            builder.Services.AddDbContext<AppDbContext>(options =>
            {
                if (databaseProvider.Equals("SqlServer", StringComparison.OrdinalIgnoreCase))
                {
                    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection"));
                }
                else
                {
                    options.UseSqlite(builder.Configuration.GetConnectionString("SqliteConnection") ?? "Data Source=spms-evaluation.db");
                }
            });

            // DataProtection: use temp directory in production (Railway has ephemeral FS)
            var dpKeysPath = builder.Environment.IsProduction()
                ? Path.Combine(Path.GetTempPath(), "DataProtectionKeys")
                : Path.Combine(builder.Environment.ContentRootPath, "DataProtectionKeys");
            builder.Services.AddDataProtection()
                .PersistKeysToFileSystem(new DirectoryInfo(dpKeysPath));

            // Production origins are explicit; local development uses the React dev server origins.
            var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? Array.Empty<string>();
            if (builder.Environment.IsProduction() && allowedOrigins.Length == 0)
            {
                throw new InvalidOperationException("Configure Cors:AllowedOrigins with the deployed frontend origin(s).");
            }
            builder.Services.AddCors(options =>
            {
                options.AddPolicy("ConfiguredOrigins", policy =>
                {
                    if (allowedOrigins.Length > 0) policy.WithOrigins(allowedOrigins);
                    else policy.WithOrigins("http://localhost:3000", "http://localhost:3001");
                    policy.AllowAnyMethod().AllowAnyHeader();
                });
            });

            // 3. FluentValidation Validators
            builder.Services.AddValidatorsFromAssemblyContaining<Program>();

            // 4. Controllers with Validation Filter
            builder.Services.AddControllers(options =>
            {
                options.Filters.Add<ValidationFilter>();
            });
            builder.Services.Configure<Microsoft.AspNetCore.Mvc.ApiBehaviorOptions>(options =>
            {
                options.SuppressModelStateInvalidFilter = true;
            });

            // 4b. Token Service
            builder.Services.AddScoped<ITokenService, TokenService>();

            // 5. JWT Authentication & Authorization
            var jwtKey = builder.Configuration["Jwt:Key"];
            if (string.IsNullOrWhiteSpace(jwtKey) || Encoding.UTF8.GetByteCount(jwtKey) < 32)
            {
                throw new InvalidOperationException("Configure Jwt:Key with a secret of at least 32 bytes. Use Jwt__Key in production.");
            }
            var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "SPMS.API";
            var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "SPMS.Client";

            builder.Services.AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
            })
            .AddJwtBearer(options =>
            {
                options.RequireHttpsMetadata = false;
                options.SaveToken = true;
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    ValidIssuer = jwtIssuer,
                    ValidAudience = jwtAudience,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
                    ClockSkew = TimeSpan.Zero
                };
                options.Events = new JwtBearerEvents
                {
                    OnTokenValidated = async context =>
                    {
                        var id = context.Principal?.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                        var tokenRole = context.Principal?.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
                        if (!int.TryParse(id, out var userId) || string.IsNullOrWhiteSpace(tokenRole))
                        {
                            context.Fail("Invalid account token.");
                            return;
                        }

                        var database = context.HttpContext.RequestServices.GetRequiredService<AppDbContext>();
                        var user = await database.Users.Include(item => item.Role).FirstOrDefaultAsync(item => item.UserID == userId);
                        if (user == null || !user.IsActive)
                        {
                            context.Fail("Account is inactive or no longer exists.");
                            return;
                        }

                        var dashboardRole = DashboardRoleMapper.Normalize(user.Role?.RoleName);
                        if (!string.Equals(tokenRole, dashboardRole, StringComparison.Ordinal))
                            context.Fail("Account role changed. Sign in again.");
                    }
                };
            });

            builder.Services.AddAuthorization(options =>
            {
                options.AddPolicy("AdminOnly", policy => policy.RequireRole("Admin", "Administrator", "Super Admin"));
                options.AddPolicy("FacultyOrAdmin", policy => policy.RequireRole("Admin", "Administrator", "Super Admin", "Faculty"));
                options.AddPolicy("StudentAccess", policy => policy.RequireRole("Admin", "Administrator", "Super Admin", "Faculty", "Student"));
            });

            // 6. OpenAPI / Scalar Documentation with Bearer Security Scheme
            builder.Services.AddOpenApi(options =>
            {
                options.AddDocumentTransformer((document, context, cancellationToken) =>
                {
                    document.Info = new()
                    {
                        Title = "Student Project Management System API",
                        Version = "v1",
                        Description = "RESTful Web API for Student Project Management System with JWT Authentication, Role-Based Access Control, Sorting, Filtering, and Pagination."
                    };

                    var securityScheme = new OpenApiSecurityScheme
                    {
                        Name = "Authorization",
                        Description = "Enter your JWT Bearer token",
                        In = ParameterLocation.Header,
                        Type = SecuritySchemeType.Http,
                        Scheme = "bearer",
                        BearerFormat = "JWT"
                    };

                    document.Components ??= new OpenApiComponents();
                    document.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();
                    document.Components.SecuritySchemes["Bearer"] = securityScheme;

                    var schemeRef = new OpenApiSecuritySchemeReference("Bearer", document);
                    var requirement = new OpenApiSecurityRequirement
                    {
                        [schemeRef] = new List<string>()
                    };

                    document.Security = new List<OpenApiSecurityRequirement> { requirement };
                    return Task.CompletedTask;
                });
            });

            var app = builder.Build();

            // Migrations must succeed before serving requests. Sample records are development-only.
            await DbInitializer.SeedAsync(app.Services, app.Environment.IsDevelopment(), builder.Configuration);

            // 8. Scalar & OpenAPI Documentation (Always available for Evaluation)
            app.MapOpenApi();
            app.MapScalarApiReference(options =>
            {
                options.Title = "SPMS - Student Project Management API Reference";
                options.Theme = ScalarTheme.Purple;
            });

            app.UseCors("ConfiguredOrigins");
            app.UseAuthentication();
            app.UseAuthorization();

            app.MapControllers();
            app.MapGet("/", () => Results.Redirect("/scalar/v1"));
            app.MapGet("/scalar", () => Results.Redirect("/scalar/v1"));

            await app.RunAsync();
        }
    }
}
