//-----------------------------------------------------------------------
// <copyright file="Program.cs" company="Kurle University">
// Copyright (c) Kurle University. All rights reserved.
// </copyright>
//-----------------------------------------------------------------------

WebApplicationBuilder builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.AddControllers();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowLocalhostFrontend", policy =>
    {
        _ = policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

builder.Services.AddDbContextPool<Backend.Infrastructure.Persistence.AppDbContext>(options =>
    Microsoft.EntityFrameworkCore.NpgsqlDbContextOptionsBuilderExtensions.UseNpgsql(
        options,
        builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddSingleton<Backend.Application.Interfaces.IPasswordHasher, Backend.Infrastructure.Security.BCryptPasswordHasher>();
builder.Services.AddScoped<Backend.Application.Services.UserService>();

WebApplication app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    _ = app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseCors("AllowLocalhostFrontend");

app.MapControllers();

app.Run();
