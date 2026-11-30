namespace backend.Models
{
    public class LoginResponse
    {
        public int Id { get; set; }

        public string? email { get; set; }
        public string? AccessToken { get; set; }

        public int ExpiresIn { get; set; }
        //public int? Role { get; set; }

        public Role Role { get; set; }
    }
}
