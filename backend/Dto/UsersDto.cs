using backend.Models;

namespace backend.Dto
{
    public class UsersDto
    {
        public int Id { get; set; }

        public string Name { get; set; }

        public string email { get; set; }

        public string Password { get; set; }

        public Role Role { get; set; }

    }
}
