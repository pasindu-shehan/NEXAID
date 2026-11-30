using backend.Dto;
using backend.Models;
using backend.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    //[Authorize]
    public class UsersController : ControllerBase
    {
        private readonly IUsersRepository _usersRepository;

        public UsersController(IUsersRepository usersRepository)
        {
            _usersRepository = usersRepository;
        }

        // GET: api/Users
        [HttpGet]
        public IActionResult GetAllUsers()
        {
            var users = _usersRepository.GetAllUsers();
            return Ok(users);
        }

        // GET: api/Users/5
        [HttpGet("{id}")]
        public IActionResult GetUserById(int id)
        {
            var user = _usersRepository.GetUserById(id);

            if (user == null)
            {
                return NotFound("User not found");
            }

            return Ok(user);
        }

        // POST: api/Users
        [HttpPost]
        public IActionResult AddUser(UsersDto user)
        {
            var result = _usersRepository.AddUser(user);
            return Ok(result);
        }

        // PUT: api/Users/5
        [HttpPut("{id}")]
        public IActionResult UpdateUser(int id, UsersDto user)
        {
            var result = _usersRepository.UpdateUser(id, user);

            if (result == "User not found")
            {
                return NotFound(result);
            }

            return Ok(result);
        }

        // DELETE: api/Users/5
        [HttpDelete("{id}")]
        public IActionResult DeleteUser(int id)
        {
            var result = _usersRepository.DeleteUser(id);

            if (result == "User not found")
            {
                return NotFound(result);
            }

            return Ok(result);
        }
    }
}