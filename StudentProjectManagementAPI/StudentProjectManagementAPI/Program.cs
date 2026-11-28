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

            // Configure Kestrel to use Railway's PORT environment variable
            var port = Environment.GetEnvironmentVariable("PORT") ?? "8080";
            builder.WebHost.UseUrls($"http://0.0.0.0:{port}");

            builder.Logging.ClearProviders();
            builder.Logging.AddConsole();

            // 1. Database Context
            var databaseProvider = builder.Configuration["Database:Provider"] ?? "Sqlite";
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

            // 2. CORS Policy — AllowAnyOrigin so both localhost and Vercel frontend work
            builder.Services.AddCors(options =>
            {
                options.AddPolicy("AllowAll", policy =>
                {
                    policy.AllowAnyOrigin()
                          .AllowAnyMethod()
                          .AllowAnyHeader();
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
            var jwtKey = builder.Configuration["Jwt:Key"] ?? "SPMS_SecretKey_For_College_Evaluation_2026_DarshanUniversity!";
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

            // 7. Seed Database
            try
            {
                await DbInitializer.SeedAsync(app.Services);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Initial database seeding skipped: {ex.Message}");
            }

            // 8. Scalar & OpenAPI Documentation (Always available for Evaluation)
            app.MapOpenApi();
            app.MapScalarApiReference(options =>
            {
                options.Title = "SPMS - Student Project Management API Reference";
                options.Theme = ScalarTheme.Purple;
            });

            app.UseCors("AllowAll");
            app.UseAuthentication();
            app.UseAuthorization();

            app.MapControllers();
            app.MapGet("/", () => Results.Redirect("/scalar/v1"));
            app.MapGet("/scalar", () => Results.Redirect("/scalar/v1"));

            await app.RunAsync();
        }
    }
}
