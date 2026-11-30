using backend.Dto;
using backend.Models;

namespace backend.Repositories
{
    public interface IUsersRepository
    {
        List<Users> GetAllUsers();
        string AddUser(UsersDto user);

        string UpdateUser(int id, UsersDto user);
        string DeleteUser(int id);

        Users GetUserById(int id);
    }
}
