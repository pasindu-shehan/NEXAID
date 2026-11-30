namespace backend.Models
{
    public enum Role
    {
        AffectedPerson,
        Coordinator,
        Admin
    }
    public class Users
    {
        public int Id { get; set; }

        public string? Name { get; set; }

        public string email { get; set; }

        public string Password { get; set; }

        public Role Role { get; set; }

    }
}
