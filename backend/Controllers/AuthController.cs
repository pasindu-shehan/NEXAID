//using backend.Repositories;
//using backend.Services;
//using Microsoft.AspNetCore.Http;
//using Microsoft.AspNetCore.Mvc;

//namespace backend.Controllers
//{
//    [Route("api/[controller]")]
//    [ApiController]
//    public class AuthController : ControllerBase
//    {
//        private readonly JwtService _jwtService;
//        private readonly IUsersRepository _usersRepository;

//        public AuthController(JwtService jwtService, IUsersRepository usersRepository)
//        {
//            _jwtService = jwtService;
//            _usersRepository = usersRepository;

//            public async Task<ActionResult<LoginResponse>> Login([FromBody] Users request, CancellationToken cancellationToken)
//        {
//            var response = await _jwtService.Authenticate(request, cancellationToken);
//            if (response == null)
//            {
//                return Unauthorized(new { message = "Invalid email or password." });
//            }
//            return Ok(response);
//        }
//    }
//}



//using backend.Models;
//using backend.Repositories;
//using backend.Services;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Mvc;

//namespace backend.Controllers
//{
//    [Route("api/[controller]")]
//    [ApiController]
//    public class AuthController : ControllerBase
//    {
//        private readonly JwtService _jwtService;
//        //private readonly IUsersRepository _usersRepository;

//        public AuthController(JwtService jwtService)
//        //public AuthController(JwtService jwtService, IUsersRepository usersRepository)
//        {
//            _jwtService = jwtService;
//            //_usersRepository = usersRepository;
//        }

//        [AllowAnonymous]
//        [HttpPost("login")]
//        public async Task<ActionResult<LoginResponse>> Login(
//            [FromBody] Users request)
//        {
//            var response = await _jwtService.Authenticate(request);

//            if (response is null)
//            {
//                return Unauthorized(new
//                {
//                    message = "Invalid email or password."
//                });
//            }

//            return Ok(response);
//        }
//    }
//}




using backend.Models;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly JwtService _jwtService;

        public AuthController(JwtService jwtService)
        {
            _jwtService = jwtService;
        }

        [AllowAnonymous]
        [HttpPost("login")]
        public async Task<ActionResult<LoginResponse>> Login(
            [FromBody] Users request)
        {
            var response = await _jwtService.Authenticate(request);

            if (response is null)
            {
                return Unauthorized(new
                {
                    message = "Invalid email or password."
                });
            }

            // Store JWT in HttpOnly cookie
            Response.Cookies.Append(
                "AccessToken",
                response.AccessToken,
                new CookieOptions
                {
                    HttpOnly = true,
                    Secure = true,
                    SameSite = SameSiteMode.None,
                    Expires = DateTimeOffset.UtcNow.AddMinutes(
                        response.ExpiresIn)
                });

            // Store role in cookie
            Response.Cookies.Append(
                "UserRole",
                response.Role.ToString(),
                new CookieOptions
                {
                    HttpOnly = false,
                    Secure = true,
                    SameSite = SameSiteMode.None,
                    Expires = DateTimeOffset.UtcNow.AddMinutes(
                        response.ExpiresIn)
                });

            return Ok(new
            {
                email = response.email,
                role = response.Role,
                expiresIn = response.ExpiresIn,
                AccessToken = response.AccessToken
            });
        }

        [HttpPost("logout")]
        public IActionResult Logout()
        {
            Response.Cookies.Delete("AccessToken");
            Response.Cookies.Delete("UserRole");

            return Ok(new
            {
                message = "Logged out successfully."
            });
        }
    }
}
