using Microsoft.AspNetCore.Identity;

namespace backend.Services
{
        public class PasswordService : IPasswordService
        {
            // You can pass 'object' or your custom 'User' entity as the generic type
            private readonly PasswordHasher<object> _passwordHasher = new();

            public string HashPassword(string password)
            {
                return _passwordHasher.HashPassword(null!, password);
            }

            public bool VerifyPassword(string hashedPassword, string providedPassword)
            {
                var result = _passwordHasher.VerifyHashedPassword(null!, hashedPassword, providedPassword);

                // Note: SuccessRehashNeeded indicates the password is valid, 
                // but was hashed using an older iteration count/algorithm and should be updated.
                return result == PasswordVerificationResult.Success ||
                       result == PasswordVerificationResult.SuccessRehashNeeded;
            }
        }
    }
