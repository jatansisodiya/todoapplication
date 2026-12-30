using todoapplication_api.DataLayer;
using todoapplication_api.Infrastructure;
using todoapplication_api.Middleware;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();



// ===== SQL Connection & Repository Registration =====
builder.Services.AddTransactionSqlConnection();
builder.Services.AddScoped<DLTodo>();
builder.Services.AddScoped<DLAuth>();
builder.Services.AddRepositories(); // Auto-discovers all *Repository classes

var app = builder.Build();

// Global exception error handler (first in pipeline)
app.UseMiddleware<GlobalExceptionMiddleware>();

// Redirect root URL to health check endpoint for easy monitoring
// This is minimal api style, you can also use app.UseEndpoints() if you prefer the traditional approach
app.MapGet("/", () => "Api is Running");



// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Add CORS Policy
app.UseCors(policy => policy
    .AllowAnyHeader()
    .AllowAnyMethod()
    .AllowAnyOrigin()
);

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
