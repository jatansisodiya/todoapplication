using Transaction.SQLConnection.Interfaces;
using todoapplication_api.Models;

namespace todoapplication_api.DataLayer
{
    /// <summary>
    /// Data Layer responsible only for calling MSSQL stored procedures
    /// through Transaction.SQLConnection's ExecuteInTransactionAsync.
    /// </summary>
    public class DLTodo(ITransactionalRepositoryAsync db)
    {
        private readonly ITransactionalRepositoryAsync _db = db;

        public Task<List<TodoItem>> GetAllTodosAsync(int userId, CancellationToken cancellationToken = default)
        {
            return _db.ExecuteInTransactionAsync<List<TodoItem>>(
                storedProcedureName: "dbo.usp_GetAllTodos",
                parameters: new { UserId = userId },
                isRead: true,
                cancellationToken: cancellationToken);
        }

        public Task<TodoItem?> GetTodoByIdAsync(int id, int userId, CancellationToken cancellationToken = default)
        {
            return _db.ExecuteInTransactionAsync<TodoItem?>(
                storedProcedureName: "dbo.usp_GetTodoById",
                parameters: new { Id = id, UserId = userId },
                isRead: true,
                cancellationToken: cancellationToken);
        }

        public Task<TodoItem> CreateTodoAsync(CreateTodoRequest request, CancellationToken cancellationToken = default)
        {
            return _db.ExecuteInTransactionAsync<TodoItem>(
                storedProcedureName: "dbo.usp_CreateTodo",
                parameters: new
                {
                    request.Title,
                    request.Completed,
                    request.UserId
                },
                isRead: false,
                cancellationToken: cancellationToken);
        }

        public Task<TodoItem?> UpdateTodoAsync(UpdateTodoRequest request, CancellationToken cancellationToken = default)
        {
            return _db.ExecuteInTransactionAsync<TodoItem?>(
                storedProcedureName: "dbo.usp_UpdateTodo",
                parameters: new
                {
                    request.Id,
                    request.Title,
                    request.Completed,
                    request.UserId
                },
                isRead: false,
                cancellationToken: cancellationToken);
        }

        public Task<int> DeleteTodoAsync(int id, int userId, CancellationToken cancellationToken = default)
        {
            return _db.ExecuteInTransactionAsync<int>(
                storedProcedureName: "dbo.usp_DeleteTodo",
                parameters: new { Id = id, UserId = userId },
                isRead: false,
                cancellationToken: cancellationToken);
        }
    }
}
