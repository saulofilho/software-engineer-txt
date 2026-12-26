# Guia Completo de JSON Web Tokens (JWT)

Este documento aborda, em nível avançado, todos os aspectos essenciais de JSON Web Tokens (JWT): definição, estrutura, algoritmos, fluxos de uso, exemplos práticos, práticas de segurança e considerações avançadas.

---

## 1. O que é JWT?

JSON Web Token (JWT) é um padrão aberto (RFC 7519) que define um método compacto e auto-contido para representar informações transferidas entre partes como um objeto JSON. O conteúdo pode ser verificado porque é assinado. Assinado não quer dizer secreto: qualquer pessoa com o token lê o payload.

* **Compacto**: cabe em URLs, parâmetros POST ou dentro de cabeçalhos HTTP.
* **Auto-contido**: contém todas as informações necessárias sobre o usuário (claims), evitando consultas adicionais ao banco de dados.

Usos comuns:

* Autenticação sem estado (stateless) em APIs RESTful.
* Autorização: controle de acesso baseado em roles e permissões.

---

## 2. Estrutura de um JWT

Um JWT é composto por três partes separadas por pontos (`.`):

```
<header>.<payload>.<signature>
```

1. **Header** (Cabeçalho)
2. **Payload** (Corpo / Claims)
3. **Signature** (Assinatura)

### 2.1 Header

* Declara o tipo do token (JWT) e o algoritmo de assinatura usado (p.ex. HMAC SHA256 ou RSA).

```json
{
  "alg": "HS256",  
  "typ": "JWT"
}
```

* Serializado em JSON e codificado em Base64Url.

### 2.2 Payload (Claims)

Contém as declarações (claims) — pares chave-valor — que carregam informações sobre a entidade (usuário) e outros metadados.

**Tipos de Claims**:

* **Registered** (padrão): `iss`, `sub`, `aud`, `exp`, `nbf`, `iat`, `jti`.
* **Public**: registrado em IANA JSON Web Token Claims Registry ou acordado entre sistemas. Ex: `email`, `role`.
* **Private**: customizadas entre emissor e consumidor.

```json
{
  "sub": "1234567890",
  "name": "Ana Exemplo",
  "admin": true,
  "iat": 1615159072,
  "exp": 1615162672
}
```

* Codificado em Base64Url.

### 2.3 Signature

Calculada para verificar a integridade do token:

```
HMACSHA256(
  base64UrlEncode(header) + "." + base64UrlEncode(payload),
  secret
)
```

Para RSA/ECDSA:

```text
RSASHA256(
  data, privateKey
)
```

* A assinatura garante que o token não foi alterado e, no caso de algoritmos assimétricos, que vem de uma fonte confiável.

---

## 3. Algoritmos de Assinatura

| Sigla | Tipo                 | Descrição                                                            |
| ----- | -------------------- | -------------------------------------------------------------------- |
| HS256 | Symmetric (HMAC)     | HMAC + SHA-256. Rápido, usa segredo compartilhado.                   |
| HS384 | Symmetric (HMAC)     | HMAC + SHA-384.                                                      |
| HS512 | Symmetric (HMAC)     | HMAC + SHA-512.                                                      |
| RS256 | Asymmetric (RSA)     | SHA-256 com RSA. Usa par chave pública/privada.                      |
| RS384 | Asymmetric (RSA)     | SHA-384 com RSA.                                                     |
| RS512 | Asymmetric (RSA)     | SHA-512 com RSA.                                                     |
| ES256 | Asymmetric (ECDSA)   | SHA-256 com ECDSA. Chaves menores, eficiente em dispositivos móveis. |
| PS256 | Asymmetric (RSA-PSS) | RSA-PSS + SHA-256. Segurança adicional contra certos ataques em RSA. |

---

## 4. Fluxos de Autenticação com JWT

### 4.1 Login / Emissão do Token

1. Usuário envia credenciais (usuário/senha) para `/login`.
2. Servidor valida credenciais.
3. Em caso de sucesso, servidor gera um JWT com claims apropriados (
   `sub`, `iat`, `exp`, roles, etc.).
4. Retorna o token ao cliente (JSON response ou cookie HTTP-only).

```json
// Exemplo de resposta JSON
{
  "access_token": "eyJhbGci...",
  "token_type": "Bearer"
}
```

### 4.2 Armazenamento no Cliente

* **LocalStorage / SessionStorage**: fácil acesso no frontend, mas vulnerável a XSS.
* **Cookies HTTP-only**: mais seguro contra XSS, mas vulnerável a CSRF sem medidas adicionais (SameSite).

### 4.3 Autorização em Requisições

* Cliente inclui o JWT no cabeçalho `Authorization`:

```
Authorization: Bearer <token>
```

* Servidor extrai e valida a assinatura, checa `exp` e outros claims (`aud`, `iss`).
* Concede ou nega acesso com base nas permissões no `payload`.

### 4.4 Refresh Tokens

Para manter sessões longas sem expor o access token:

1. Emite `access_token` (curta validade) e `refresh_token` (longa validade).
2. Quando `access_token` expira, cliente faz requisição a `/refresh` enviando o `refresh_token`.
3. Servidor valida o `refresh_token` e emite novos tokens.

* **Armazenamento**: `refresh_token` deve ser guardado com segurança (cookie HTTP-only).
* **Regras**: usar blacklist/revogar se for necessário encerrar sessão.

---

## 5. Exemplos Práticos

### 5.1 Node.js com `jsonwebtoken`

```js
const jwt = require('jsonwebtoken');
const secret = process.env.JWT_SECRET;

// Gerar token
function generateToken(payload) {
  return jwt.sign(payload, secret, { algorithm: 'HS256', expiresIn: '1h' });
}

// Verificar token
function verifyToken(token) {
  try {
    return jwt.verify(token, secret, { algorithms: ['HS256'] }); // fixe o algoritmo
  } catch (err) {
    throw new Error('Token inválido');
  }
}
```

### 5.2 Python com `PyJWT`

```py
import jwt
import os
from datetime import datetime, timedelta, timezone

SECRET = os.environ['JWT_SECRET']  # 32 bytes aleatórios ou mais para HS256

def create_token(user_id):
    now = datetime.now(timezone.utc)
    payload = {
        'sub': user_id,
        'iat': now,
        'exp': now + timedelta(hours=1)
    }
    return jwt.encode(payload, SECRET, algorithm='HS256')


def decode_token(token):
    try:
        return jwt.decode(token, SECRET, algorithms=['HS256'])
    except jwt.ExpiredSignatureError:
        raise Exception('Token expirado')
```

### 5.3 C# (.NET) com `System.IdentityModel.Tokens.Jwt`

```csharp
var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

var tokenDescriptor = new SecurityTokenDescriptor
{
    Subject = new ClaimsIdentity(new[] {
        new Claim(JwtRegisteredClaimNames.Sub, userId),
        new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
    }),
    Expires = DateTime.UtcNow.AddHours(1),
    SigningCredentials = credentials
};

var tokenHandler = new JwtSecurityTokenHandler();
var token = tokenHandler.CreateToken(tokenDescriptor);
var tokenString = tokenHandler.WriteToken(token);
```

---

## 6. Práticas de Segurança

1. **Use HTTPS** para evitar interceptação de tokens.
2. **Expire tokens rapidamente** (curta duração) e use refresh tokens.
3. **Proteja secret keys** em variáveis de ambiente ou vaults.
4. **Valide** todos os claims relevantes: `exp`, `nbf`, `iss`, `aud`.
5. **Não armazene informações sensíveis** (senhas, PII) no payload.
6. **Proteja contra XSS/CSRF** dependendo do método de armazenamento.
7. **Rotacione** e revogue keys/refresh tokens se necessário (lista negra).

---

## 7. Considerações Avançadas

### 7.1 JWE: Tokens Criptografados

* JSON Web Encryption (JWE) permite criptografar o conteúdo do JWT, garantindo confidencialidade.
* Formato: cinco partes: `header.encryptedKey.iv.ciphertext.tag`.

### 7.2 JWK: JSON Web Key

* Padrão para representar chaves públicas/privadas em JSON.
* Permite distribuição de chaves públicas via endpoint `/.well-known/jwks.json`.

### 7.3 Manipulação de Claims Dinâmicas

* **Roles/Permissions**: incluir arrays de permissões e checar no middleware.
* **Multitenancy**: claim `tenant_id` e scopo de acesso.

### 7.4 Algoritmos de Assinatura `none`

* **Nunca** use `alg: none`. Incluir validação estrita de algoritmo.

---

### Conclusão

JWT é uma ferramenta poderosa para autenticação e autorização sem estado. Compreender sua estrutura, mecanismos de assinatura e práticas de segurança é essencial para implementações seguras e escaláveis.

---

## Exemplo executável: um JWT feito à mão

Para estudar, só com a biblioteca padrão. Em produção, use uma biblioteca mantida.

```python run
import base64, hashlib, hmac, json

SEGREDO = b'segredo-de-estudo-com-32-bytes-ou-mais!'

def b64(dados):
    return base64.urlsafe_b64encode(dados).rstrip(b'=').decode()

def desb64(texto):
    return base64.urlsafe_b64decode(texto + '=' * (-len(texto) % 4))

def assinar(claims):
    partes = [b64(json.dumps(x, separators=(',', ':')).encode())
              for x in ({'alg': 'HS256', 'typ': 'JWT'}, claims)]
    corpo = '.'.join(partes)
    return corpo + '.' + b64(hmac.new(SEGREDO, corpo.encode(), hashlib.sha256).digest())

def verificar(token, agora):
    cabecalho, payload, assinatura = token.split('.')
    if json.loads(desb64(cabecalho)).get('alg') != 'HS256':
        return 'algoritmo recusado'
    esperada = hmac.new(SEGREDO, f'{cabecalho}.{payload}'.encode(), hashlib.sha256).digest()
    if not hmac.compare_digest(esperada, desb64(assinatura)):
        return 'assinatura inválida'
    claims = json.loads(desb64(payload))
    return 'expirado' if agora >= claims['exp'] else claims

token = assinar({'sub': 'u42', 'role': 'user', 'exp': 2000})
cab, corpo, assin = token.split('.')

print(cab)                      # => eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
print(desb64(corpo).decode())   # => {"sub":"u42","role":"user","exp":2000}
print(verificar(token, 1500))   # => {'sub': 'u42', 'role': 'user', 'exp': 2000}
print(verificar(token, 2500))   # => expirado

# Ataque 1: trocar o papel sem conhecer o segredo
falso = b64(b'{"sub":"u42","role":"admin","exp":2000}')
print(verificar(f'{cab}.{falso}.{assin}', 1500))  # => assinatura inválida

# Ataque 2: declarar que o token não tem assinatura
none = b64(b'{"alg":"none","typ":"JWT"}')
print(verificar(f'{none}.{falso}.', 1500))        # => algoritmo recusado
```

A segunda linha impressa mostra o ponto mais esquecido: **sem o segredo já dá para ler o payload**.

## JWT ou sessão no servidor?

| | Sessão no servidor | JWT |
| --- | --- | --- |
| Revogar agora | Apaga a sessão | Difícil: vale até o `exp`, a menos que haja lista de bloqueio |
| Consulta por requisição | Sim (Redis, banco) | Não |
| Vários serviços validando | Precisam do armazenamento comum | Só da chave pública |
| Um site com um backend | Escolha mais simples | Complexidade sem ganho |

## Armadilhas

- **`decode` sem verificar**: várias bibliotecas têm uma função que só lê. Não use para autorizar.
- **Confusão de algoritmo**: aceitar o `alg` que vem no token permite usar a chave pública RSA como segredo HMAC. Fixe a lista de algoritmos.
- **Segredo curto** em HS256: pode ser quebrado offline com um único token. Use valor aleatório de pelo menos 256 bits.
- **`kid` ou `jku` usados sem validação**: podem apontar para chave ou URL do atacante.
- **Papel dentro do token**: se o usuário perde o papel, o token antigo continua valendo. Mantenha `exp` curto.

## Referências

- [RFC 7519: JSON Web Token](https://www.rfc-editor.org/rfc/rfc7519)
- [RFC 8725: JWT Best Current Practices](https://www.rfc-editor.org/rfc/rfc8725)
- [OWASP: JSON Web Token Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html)
- [PyJWT: documentação](https://pyjwt.readthedocs.io/en/stable/)
- Veja também: [OAuth 2.0](../oauth2/oauth2.md), [OpenID Connect](../openid-connect/openid.md)
