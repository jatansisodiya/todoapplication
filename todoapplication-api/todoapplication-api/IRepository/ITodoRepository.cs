using todoapplication_api.Models;

namespace todoapplication_api.IRepository
{
    public interface ITodoRepository
    {
        Task<List<TodoItem>> GetAllTodosAsync(int userId, CancellationToken cancellationToken = default);
        Task<TodoItem?> GetTodoByIdAsync(int id, int userId, CancellationToken cancellationToken = default);
        Task<TodoItem> CreateTodoAsync(CreateTodoRequest request, CancellationToken cancellationToken = default);
        Task<TodoItem?> UpdateTodoAsync(int id, UpdateTodoRequest request, CancellationToken cancellationToken = default);
        Task<bool> DeleteTodoAsync(int id, int userId, CancellationToken cancellationToken = default);
    }
}
