using backend.Dto;
using backend.Models;
using backend.Services;

namespace backend.Repositories
{
    public class UsersRepository:IUsersRepository
    {
        private readonly ApplicationDbContext _context;
        private readonly IPasswordService _passwordService;
        public UsersRepository(ApplicationDbContext context, IPasswordService passwordService)
        {
            _context = context;
            _passwordService = passwordService;
        }

        public List<Users> GetAllUsers()
        {
            return _context.Users.ToList();
        }

        public string AddUser(UsersDto user)
        {
            var users = new Users
            {
                Name = user.Name,
                email = user.email,
                //Password = user.Password,
                Password = _passwordService.HashPassword(user.Password),
                //Role = user.Role
                Role = (Role)user.Role
            };
            _context.Users.Add(users);
            _context.SaveChanges();
            return "User Added Successfully";
        }

        public string UpdateUser(int id, UsersDto user)
        {
            var users = _context.Users.FirstOrDefault(u => u.Id == id);
            if (users == null)
            {
                return "User not found";
            }
            users.Name = user.Name;
            users.email = user.email;
            users.Password = user.Password;
            users.Role = user.Role;
            _context.Users.Update(users);
            _context.SaveChanges();
            return "User Updated Successfully";
        }

        public string DeleteUser(int id)
        {
            var users = _context.Users.FirstOrDefault(u => u.Id == id);
            if (users == null)
            {
                return "User not found";
            }
            _context.Users.Remove(users);
            _context.SaveChanges();
            return "User Deleted Successfully";
        }

        public Users GetUserById(int id)
        {
            var user = _context.Users.FirstOrDefault(u => u.Id == id);

            return user;
        }
    }
}
 
