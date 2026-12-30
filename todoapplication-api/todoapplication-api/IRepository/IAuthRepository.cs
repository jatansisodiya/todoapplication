using todoapplication_api.Models;

namespace todoapplication_api.IRepository
{
    public interface IAuthRepository
    {
        Task<UserDto> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default);
        Task<UserDto> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default);
    }
}
