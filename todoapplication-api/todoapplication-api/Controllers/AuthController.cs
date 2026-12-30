using Microsoft.AspNetCore.Mvc;
using todoapplication_api.IRepository;
using todoapplication_api.Models;

namespace todoapplication_api.Controllers
{
    [Route("api/auth")]
    [ApiController]
    public class AuthController(IAuthRepository authRepository) : ControllerBase
    {
        private readonly IAuthRepository _authRepository = authRepository;

        // POST: api/auth/register
        [HttpPost("register")]
        [ProducesResponseType(typeof(ApiResponse<UserDto>), StatusCodes.Status201Created)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<ApiResponse<UserDto>>> Register(
            [FromBody] RegisterRequest request,
            CancellationToken cancellationToken)
        {
            var user = await _authRepository.RegisterAsync(request, cancellationToken);
            var response = ApiResponse<UserDto>.Ok(
                user,
                "Account created successfully.",
                StatusCodes.Status201Created);

            return StatusCode(StatusCodes.Status201Created, response);
        }

        // POST: api/auth/login
        [HttpPost("login")]
        [ProducesResponseType(typeof(ApiResponse<UserDto>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status401Unauthorized)]
        public async Task<ActionResult<ApiResponse<UserDto>>> Login(
            [FromBody] LoginRequest request,
            CancellationToken cancellationToken)
        {
            var user = await _authRepository.LoginAsync(request, cancellationToken);
            return Ok(ApiResponse<UserDto>.Ok(user, "Login successful."));
        }
    }
}
