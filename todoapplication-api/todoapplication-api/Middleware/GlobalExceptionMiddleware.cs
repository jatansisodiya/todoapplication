using System.Text.Json;
using todoapplication_api.Models;
using Transaction.SQLConnection.Exceptions;

namespace todoapplication_api.Middleware
{
    /// <summary>
    /// Global exception handling middleware. Catches unhandled exceptions, logs them,
    /// and returns a standardized JSON ApiResponse without leaking sensitive details.
    /// </summary>
    public class GlobalExceptionMiddleware(
        RequestDelegate next,
        ILogger<GlobalExceptionMiddleware> logger,
        IHostEnvironment environment)
    {
        private readonly RequestDelegate _next = next;
        private readonly ILogger<GlobalExceptionMiddleware> _logger = logger;
        private readonly IHostEnvironment _environment = environment;

        private static readonly JsonSerializerOptions JsonOptions = new()
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        };

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Unhandled exception on {Method} {Path}",
                    context.Request.Method,
                    context.Request.Path);

                await WriteErrorResponseAsync(context, ex);
            }
        }

        private async Task WriteErrorResponseAsync(HttpContext context, Exception exception)
        {
            var (statusCode, message) = MapException(exception);

            var errors = _environment.IsDevelopment()
                ? new List<string> { exception.Message }
                : null;

            var payload = ApiResponse<object>.Fail(message, statusCode, errors);

            context.Response.ContentType = "application/json";
            context.Response.StatusCode = statusCode;

            await context.Response.WriteAsync(JsonSerializer.Serialize(payload, JsonOptions));
        }

        private (int StatusCode, string Message) MapException(Exception exception)
        {
            return exception switch
            {
                ArgumentException argEx => (StatusCodes.Status400BadRequest, argEx.Message),
                UnauthorizedAccessException unauthEx => (StatusCodes.Status401Unauthorized, unauthEx.Message),
                KeyNotFoundException notFoundEx => (StatusCodes.Status404NotFound, notFoundEx.Message),
                DatabaseException => (StatusCodes.Status500InternalServerError, "A database error occurred while processing your request."),
                OperationCanceledException => (StatusCodes.Status400BadRequest, "The request was cancelled."),
                _ => (
                    StatusCodes.Status500InternalServerError,
                    _environment.IsDevelopment()
                        ? exception.Message
                        : "An unexpected error occurred. Please try again later."
                )
            };
        }
    }
}
