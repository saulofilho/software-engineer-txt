# DTO (Data Transfer Object)

Objeto que só **carrega dados** entre camadas ou sistemas. Sem regra de negócio, sem acesso a banco. Define exatamente o que entra e o que sai.

## Por que não devolver a entidade direto?

- **Vaza dados:** `User` tem `password_digest`, `cpf`, `is_admin`.
- **Amarra a API ao banco:** renomear uma coluna quebra os clientes.
- **Aceita o que não devia:** ligar o JSON recebido direto na entidade permite que alguém mande `"is_admin": true` (*mass assignment*).

## Exemplo

```python run
from dataclasses import asdict, dataclass

@dataclass
class User:               # entidade: tudo que o sistema sabe
    id: int
    name: str
    email: str
    password_hash: str
    is_admin: bool = False

@dataclass(frozen=True)
class UserOut:            # saída: o que o cliente pode ver
    id: int
    name: str

    @classmethod
    def of(cls, user: User) -> "UserOut":
        return cls(id=user.id, name=user.name)

@dataclass(frozen=True)
class CreateUserIn:       # entrada: o que o cliente pode mandar
    name: str
    email: str

    @classmethod
    def parse(cls, body: dict) -> "CreateUserIn":
        if "@" not in body.get("email", ""):
            raise ValueError("e-mail inválido")
        return cls(name=body["name"].strip(), email=body["email"].lower())

entrada = CreateUserIn.parse({"name": " Ana ", "email": "ANA@x.com", "is_admin": True})
user = User(id=1, name=entrada.name, email=entrada.email, password_hash="...")
print(asdict(UserOut.of(user)))  # => {'id': 1, 'name': 'Ana'}
print(user.is_admin)             # => False
```

O `is_admin` enviado pelo cliente foi ignorado, porque o DTO de entrada não o conhece. DTOs de entrada e de saída são **diferentes**: o cliente não manda `id`.

## Em outras linguagens

```java
// Java 16+: um record já traz construtor, getters, equals e toString.
public record UserDTO(Long id, String name) {
    public static UserDTO of(User user) {
        return new UserDTO(user.getId(), user.getName());
    }
}
```

- **C#:** `public record UserDto(long Id, string Name);`
- **TypeScript:** `type UserDto = Pick<User, "id" | "name">`. Só existe na compilação: valide a entrada com Zod ou similar.
- **Rails:** serializers (Alba, Blueprinter) na saída, `params.expect` na entrada.
- **FastAPI:** modelos do Pydantic, com `response_model`.

## DTO, Value Object ou Entity?

| | Tem identidade | Tem regra | Para quê |
| --- | --- | --- | --- |
| DTO | não | não | transportar |
| [Value Object](../../architectural-patterns/domain-driven-design/domain-driven-design.md) | não | sim | representar um valor válido |
| Entity | sim | sim | representar algo que dura |

## Quando usar

Nas **fronteiras**: API pública, fila, integração. Entre camadas do mesmo módulo, com os mesmos campos, costuma ser só cópia.

## Armadilhas

- Validar **formato** no DTO é certo; regra de negócio, não.
- Um DTO gigante para todas as telas: faça um por necessidade.
- Datas e dinheiro: defina o formato (ISO 8601 com fuso; centavos em inteiro).

## Referências

- [Data Transfer Object (Martin Fowler)](https://martinfowler.com/eaaCatalog/dataTransferObject.html)
- [OWASP: Mass Assignment](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html)
