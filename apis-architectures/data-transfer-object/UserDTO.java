// DTO para representar dados de um usuário.
// Um record (Java 16+) já traz construtor, getters, equals, hashCode e toString.
public record UserDTO(Long id, String name, String email) {

    // Validação de formato na criação; regra de negócio fica no domínio.
    public UserDTO {
        if (email == null || !email.contains("@")) {
            throw new IllegalArgumentException("e-mail inválido");
        }
    }

    // Em uma API REST, o servidor devolve o UserDTO em vez da entidade completa,
    // para não expor campos internos (senha, papéis).
    public static void main(String[] args) {
        System.out.println(new UserDTO(1L, "Ana", "ana@example.com"));
    }
}
