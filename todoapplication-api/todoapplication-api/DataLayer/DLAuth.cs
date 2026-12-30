using todoapplication_api.Models;
using Transaction.SQLConnection.Interfaces;

namespace todoapplication_api.DataLayer
{
    /// <summary>
    /// Data Layer for Auth operations using ExecuteInTransactionAsync.
    /// </summary>
    public class DLAuth(ITransactionalRepositoryAsync db)
    {
        private readonly ITransactionalRepositoryAsync _db = db;

        public Task<UserRecord?> GetUserByEmailAsync(string email, CancellationToken cancellationToken = default)
        {
            return _db.ExecuteInTransactionAsync<UserRecord?>(
                storedProcedureName: "dbo.usp_GetUserByEmail",
                parameters: new { Email = email },
                isRead: true,
                cancellationToken: cancellationToken);
        }

        public Task<UserDto?> GetUserByIdAsync(int userId, CancellationToken cancellationToken = default)
        {
            return _db.ExecuteInTransactionAsync<UserDto?>(
                storedProcedureName: "dbo.usp_GetUserById",
                parameters: new { UserId = userId },
                isRead: true,
                cancellationToken: cancellationToken);
        }

        public Task<UserDto> RegisterUserAsync(
            string fullName,
            string email,
            string passwordHash,
            CancellationToken cancellationToken = default)
        {
            return _db.ExecuteInTransactionAsync<UserDto>(
                storedProcedureName: "dbo.usp_RegisterUser",
                parameters: new
                {
                    FullName = fullName,
                    Email = email,
                    PasswordHash = passwordHash
                },
                isRead: false,
                cancellationToken: cancellationToken);
        }
    }
}
