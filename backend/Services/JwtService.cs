using backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace backend.Services
{
    public class JwtService
    {
        private readonly ApplicationDbContext _dbContext;
        private readonly IConfiguration _configuration;
        private readonly IPasswordService _passwordService;

        public JwtService(
            ApplicationDbContext dbContext,
            IConfiguration configuration,
            IPasswordService passwordService)
        {
            _dbContext = dbContext;
            _configuration = configuration;
            _passwordService = passwordService;
        }

        public async Task<LoginResponse?> Authenticate(
            Users request,
            CancellationToken cancellationToken = default)
        {
            // Validate request
            if (request == null ||
                string.IsNullOrWhiteSpace(request.email) ||
                string.IsNullOrWhiteSpace(request.Password))
            {
                return null;
            }

            // Find user
            var email = request.email.Trim().ToLowerInvariant();

            var userAccount = await _dbContext.Users
                .FirstOrDefaultAsync(
                    u => u.email == email,
                    cancellationToken);

            // Verify user and password
            if (userAccount == null ||
                !_passwordService.VerifyPassword(
                    userAccount.Password,
                    request.Password))
            {
                return null;
            }

            // Get JWT configuration
            var issuer = _configuration["JwtConfig:Issuer"];
            var audience = _configuration["JwtConfig:Audience"];
            var key = _configuration["JwtConfig:Key"];

            var tokenValidityMins =
                _configuration.GetValue<int>(
                    "JwtConfig:ExpiryInMinutes");

            // Validate JWT configuration
            if (string.IsNullOrWhiteSpace(issuer) ||
                string.IsNullOrWhiteSpace(audience) ||
                string.IsNullOrWhiteSpace(key))
            {
                throw new InvalidOperationException(
                    "JWT configuration is missing.");
            }

            if (tokenValidityMins <= 0)
            {
                throw new InvalidOperationException(
                    "JWT expiration must be greater than zero.");
            }

            var keyBytes = Encoding.UTF8.GetBytes(key);

            //if (keyBytes.Length < 32)
            //{
            //    throw new InvalidOperationException(
            //        "JWT key must be at least 32 bytes.");
            //}

            // Generate token expiry
            var expiryTime = DateTime.UtcNow.AddMinutes(
                tokenValidityMins);

            // Create claims
            var claims = new[]
            {
                new Claim(
                    ClaimTypes.NameIdentifier,
                    userAccount.Id.ToString()),

                new Claim(
                    ClaimTypes.Name,
                    userAccount.email),

                new Claim(
                    ClaimTypes.Role,
                    userAccount.Role.ToString())
            };

            // Create JWT token
            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),

                Expires = expiryTime,

                Issuer = issuer,

                Audience = audience,

                SigningCredentials = new SigningCredentials(
                    new SymmetricSecurityKey(keyBytes),
                    SecurityAlgorithms.HmacSha256Signature)
            };

            var tokenHandler = new JwtSecurityTokenHandler();

            var securityToken = tokenHandler.CreateToken(
                tokenDescriptor);

            var accessToken = tokenHandler.WriteToken(
                securityToken);

            // Return login response
            return new LoginResponse
            {
                email = userAccount.email,
                AccessToken = accessToken,
                ExpiresIn = tokenValidityMins,
                Role = userAccount.Role
            };
        }
    }
}