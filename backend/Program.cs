using backend.Models;
using backend.Repositories;
using backend.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddControllers();
builder.Services.AddScoped<IAffextedPeopleRepository, AffectedPeopleRepository>();

builder.Services.AddScoped<IComplaintsRepository, ComplaintsRepository>();

builder.Services.AddScoped<IEmergencyCoordinatorRepository, EmergencyCoordinatorRepository>();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();


//AI implementing
builder.Services.AddHttpClient<
    IAIEmbeddingService,
    AIEmbeddingService>(client =>
    {
        client.BaseAddress = new Uri(
            "http://localhost:8000"
        );

        client.Timeout = TimeSpan.FromSeconds(60);
    });


builder.Services.AddScoped<
    IDuplicateDetectionService,
    DuplicateDetectionService>();

//Password Service 

builder.Services.AddScoped<IPasswordService, PasswordService>();

//Authentication
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
}).AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken= true;
    options.TokenValidationParameters =  new TokenValidationParameters
    {
        ValidIssuer = builder.Configuration["JwtConfig:Issuer"],
        ValidAudience = builder.Configuration["JwtConfig:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["JwtConfig:Key"]!)),
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true
    };
   
});
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("AdminOnly", policy => policy.RequireRole("Admin"));
    options.AddPolicy("CoordinatorOnly", policy => policy.RequireRole("Coordinator"));
    options.AddPolicy("AffectedPersonOnly", policy => policy.RequireRole("AffectedPerson"));
});

builder.Services.AddScoped<IUsersRepository, UsersRepository>();
builder.Services.AddScoped<JwtService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});


var app = builder.Build();




//builder.Services
//    .AddHttpClient<IAIEmbeddingService, AIEmbeddingService>()
//    .ConfigureHttpClient(client =>
//    {
//        client.BaseAddress = new Uri("http://localhost:8000");
//        client.Timeout = TimeSpan.FromSeconds(60);
//    });




// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();


app.UseRouting();
// CORS must come before authentication and authorization
app.UseCors("AllowFrontend");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
