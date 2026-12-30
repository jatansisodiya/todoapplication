using todoapplication_api.DataLayer;
using todoapplication_api.IRepository;
using todoapplication_api.Models;

namespace todoapplication_api.Repository
{
    /// <summary>
    /// Business logic layer for Todos. Validates input, enforces UserId ownership,
    /// and delegates database calls to DLTodo.
    /// </summary>
    public class TodoRepository(DLTodo dlTodo) : ITodoRepository
    {
        private readonly DLTodo _dlTodo = dlTodo;
        private const int MaxTitleLength = 255;

        public Task<List<TodoItem>> GetAllTodosAsync(int userId, CancellationToken cancellationToken = default)
        {
            ValidateUserId(userId);
            return _dlTodo.GetAllTodosAsync(userId, cancellationToken);
        }

        public Task<TodoItem?> GetTodoByIdAsync(int id, int userId, CancellationToken cancellationToken = default)
        {
            ValidateTodoId(id);
            ValidateUserId(userId);

            return _dlTodo.GetTodoByIdAsync(id, userId, cancellationToken);
        }

        public Task<TodoItem> CreateTodoAsync(CreateTodoRequest request, CancellationToken cancellationToken = default)
        {
            ArgumentNullException.ThrowIfNull(request);

            string normalizedTitle = ValidateAndNormalizeTitle(request.Title);
            ValidateUserId(request.UserId);

            var cleanRequest = new CreateTodoRequest
            {
                Title = normalizedTitle,
                Completed = request.Completed,
                UserId = request.UserId
            };

            return _dlTodo.CreateTodoAsync(cleanRequest, cancellationToken);
        }

        public async Task<TodoItem?> UpdateTodoAsync(int id, UpdateTodoRequest request, CancellationToken cancellationToken = default)
        {
            ArgumentNullException.ThrowIfNull(request);

            ValidateTodoId(id);
            ValidateUserId(request.UserId);

            if (request.Id > 0 && request.Id != id)
            {
                throw new ArgumentException("Route ID does not match request body ID.");
            }

            string normalizedTitle = ValidateAndNormalizeTitle(request.Title);

            var cleanRequest = new UpdateTodoRequest
            {
                Id = id,
                Title = normalizedTitle,
                Completed = request.Completed,
                UserId = request.UserId
            };

            return await _dlTodo.UpdateTodoAsync(cleanRequest, cancellationToken);
        }

        public async Task<bool> DeleteTodoAsync(int id, int userId, CancellationToken cancellationToken = default)
        {
            ValidateTodoId(id);
            ValidateUserId(userId);

            int affectedRows = await _dlTodo.DeleteTodoAsync(id, userId, cancellationToken);
            return affectedRows > 0;
        }

        private static void ValidateTodoId(int id)
        {
            if (id <= 0)
            {
                throw new ArgumentException("Todo ID must be greater than zero.", nameof(id));
            }
        }

        private static void ValidateUserId(int userId)
        {
            if (userId <= 0)
            {
                throw new ArgumentException("A valid UserId is required.", nameof(userId));
            }
        }

        private static string ValidateAndNormalizeTitle(string title)
        {
            string trimmed = (title ?? string.Empty).Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
            {
                throw new ArgumentException("Todo title is required.");
            }

            if (trimmed.Length > MaxTitleLength)
            {
                throw new ArgumentException($"Todo title cannot exceed {MaxTitleLength} characters.");
            }

            return trimmed;
        }
    }
}
