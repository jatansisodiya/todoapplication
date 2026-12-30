using Microsoft.AspNetCore.Identity;
using todoapplication_api.DataLayer;
using todoapplication_api.IRepository;
using todoapplication_api.Models;

namespace todoapplication_api.Repository
{
    /// <summary>
    /// Business logic for user registration and login.
    /// Uses PBKDF2 password hashing via ASP.NET Core PasswordHasher.
    /// </summary>
    public class AuthRepository(DLAuth dlAuth) : IAuthRepository
    {
        private readonly DLAuth _dlAuth = dlAuth;
        private readonly PasswordHasher<UserRecord> _passwordHasher = new();
        private const int MinPasswordLength = 6;
        private const int MaxFullNameLength = 150;

        public async Task<UserDto> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default)
        {
            ArgumentNullException.ThrowIfNull(request);

            string fullName = (request.FullName ?? string.Empty).Trim();
            string email = (request.Email ?? string.Empty).Trim().ToLowerInvariant();
            string password = request.Password ?? string.Empty;

            ValidateRegistrationFields(fullName, email, password);

            var existingUser = await _dlAuth.GetUserByEmailAsync(email, cancellationToken);
            if (existingUser is not null)
            {
                throw new ArgumentException("An account with this email already exists.");
            }

            var tempUser = new UserRecord { FullName = fullName, Email = email };
            string passwordHash = _passwordHasher.HashPassword(tempUser, password);

            return await _dlAuth.RegisterUserAsync(fullName, email, passwordHash, cancellationToken);
        }

        public async Task<UserDto> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
        {
            ArgumentNullException.ThrowIfNull(request);

            string email = (request.Email ?? string.Empty).Trim().ToLowerInvariant();
            string password = request.Password ?? string.Empty;

            if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
            {
                throw new ArgumentException("Email and password are required.");
            }

            var user = await _dlAuth.GetUserByEmailAsync(email, cancellationToken);
            if (user is null)
            {
                throw new UnauthorizedAccessException("Invalid email or password.");
            }

            var verifyResult = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, password);
            if (verifyResult == PasswordVerificationResult.Failed)
            {
                throw new UnauthorizedAccessException("Invalid email or password.");
            }

            return new UserDto
            {
                UserId = user.UserId,
                FullName = user.FullName,
                Email = user.Email
            };
        }

        private static void ValidateRegistrationFields(string fullName, string email, string password)
        {
            if (string.IsNullOrWhiteSpace(fullName))
            {
                throw new ArgumentException("Full name is required.");
            }

            if (fullName.Length > MaxFullNameLength)
            {
                throw new ArgumentException($"Full name cannot exceed {MaxFullNameLength} characters.");
            }

            if (string.IsNullOrWhiteSpace(email) || !email.Contains('@') || !email.Contains('.'))
            {
                throw new ArgumentException("Please enter a valid email address.");
            }

            if (password.Length < MinPasswordLength)
            {
                throw new ArgumentException($"Password must be at least {MinPasswordLength} characters.");
            }
        }
    }
}
