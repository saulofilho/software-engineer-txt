# Guia Completo de OpenID Connect (OIDC)

Este guia aborda, em nível avançado, o **OpenID Connect (OIDC)** — uma camada de identidade construída sobre OAuth 2.0 — incluindo conceitos, fluxos, componentes, segurança, exemplos práticos e implementação de servidores e clientes.

---

## 1. Visão Geral

* **OpenID Connect** é um protocolo de autenticação federada que estende OAuth 2.0 para fornecer informações de identidade do usuário (ID Token) de forma segura.
* **Pilares**:

  * Baseado em **OAuth 2.0** para autorização.
  * Usa **JWT** para ID Tokens.
  * Padrões definidos pelo **OIDC** e **OpenID Foundation**.
* **Objetivos**:

  1. Autenticar usuários (quem eles são).
  2. Obter perfil de usuário (claims).
  3. Integrar login único (SSO) em múltiplas aplicações.

---

## 2. Componentes Principais

* **Relying Party (RP)**: aplicação cliente que confia no provedor OIDC.
* **OpenID Provider (OP)**: servidor de autorização que implementa OIDC (ex: Keycloak, Auth0, Microsoft Entra ID).
* **Discovery Endpoint**: `/.well-known/openid-configuration` fornece metadados do OP.
* **Authorization Endpoint**: inicia fluxo de autorização.
* **Token Endpoint**: troca código por tokens.
* **UserInfo Endpoint**: retorna informações adicionais do usuário.
* **JWKS Endpoint**: expõe chaves públicas para verificar tokens.

---

## 3. Fluxos de Autenticação

### 3.1 Authorization Code Flow (Recomendado)

1. RP redireciona usuário:

   ```text
   GET /authorize?
     response_type=code
     &client_id={client_id}
     &redirect_uri={redirect_uri}
     &scope=openid profile email
     &state={state}
     &nonce={nonce}
   ```
2. OP autentica usuário e obtém consentimento.
3. OP redireciona para `redirect_uri?code={code}&state={state}`.
4. RP faz POST a `/token`:

   ```http
   POST /token
   grant_type=authorization_code
   &code={code}
   &redirect_uri={redirect_uri}
   Authorization: Basic base64(client_id:client_secret)
   ```
5. OP retorna JSON com `access_token`, `id_token`, `refresh_token`.
6. RP valida `id_token` (signature, `iss`, `aud`, `nonce`, `exp`).
7. RP opcionalmente chama `/userinfo` com `access_token` para claims adicionais.

### 3.2 Hybrid Flow

* Combina código e tokens flow: `response_type=code id_token token`.
* Entrega parte dos tokens já no redirect, antes da chamada a `/token`. Raro hoje; prefira Code + PKCE.

### 3.3 Implicit Flow *\[Depreciado]*

* Fluxo antigo para SPAs: `response_type=id_token token`, mas não recomendado — prefira Code+PKCE.

---

## 4. Tokens e Claims

### 4.1 ID Token (JWT)

* **Campos (claims) básicos**:

  * `iss`: issuer.
  * `sub`: subject (identifier do usuário).
  * `aud`: audience (client\_id).
  * `exp`, `iat`, `auth_time`.
  * `nonce`: prevenção de replay.
* **Scope `openid`** é obrigatório.
* **Claims opcionais**: `name`, `email`, `picture`, `updated_at`, definidos em `profile`, `email` scopes.

### 4.2 Access Token

* Credencial para acessar recursos (Resource Server/API).
* Formato tipicamente **opaque** ou **JWT** (depende do OP).

### 4.3 Refresh Token

* Usado para obter novos access e id tokens sem reautenticar o usuário.
* Deve ser armazenado com segurança (HttpOnly cookie ou secure storage).

---

## 5. Inline OIDC (Discovery & JWKS)

* **Discovery**: RP obtém configurações automaticamente:

  ```json
  GET /.well-known/openid-configuration
  ```

* Importante campos:

  * `authorization_endpoint`, `token_endpoint`, `userinfo_endpoint`, `jwks_uri`.
  * Algoritmos suportados (`id_token_signing_alg_values_supported`).

* **JWKS**: JSON Web Key Set para validar signatures:

  ```json
  GET /.well-known/jwks.json
  ```

---

## 6. Segurança e Melhores Práticas

1. **TLS obrigatório** para todos endpoints.
2. **Validation de ID Token**: verificar assinatura, `iss`, `aud`, `nonce` e tempo de expiração.
3. **PKCE** para Authorization Code Flow em SPAs e clientes públicos.
4. **Param `state`** para proteção CSRF.
5. **Scope Mínimo**: solicitar apenas scopes necessários.
6. **Proteção de Refresh Tokens**: revogação e rotação periódica.
7. **Token Revocation & Introspection**: implementar endpoints RFC 7009 e 7662.

---

## 7. Exemplo de Implementação de OP com Keycloak

1. **Instalar Keycloak** via Docker:

   ```bash
   docker run -p 8080:8080 -e KC_BOOTSTRAP_ADMIN_USERNAME=admin -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin quay.io/keycloak/keycloak:latest start-dev
   ```
2. **Criar Realm** e **Client** no Console Admin.
3. **Configurar Client**:

   * **Client authentication** ligado para apps com backend (cliente confidencial, com secret); desligado para SPAs (cliente público, com PKCE).
   * Valid Redirect URIs.
   * Scopes: `openid`, `profile`, `email`.
4. **Endpoints** disponíveis:

   * `http://localhost:8080/realms/{realm}/.well-known/openid-configuration`

---

## 8. Exemplo de Cliente OIDC em ASP.NET Core

```csharp
// appsettings.json
"OIDC": {
  "Authority": "https://auth.example.com/realms/demo",
  "ClientId": "myclient",
  "ClientSecret": "secret",
  "ResponseType": "code",
  "SaveTokens": true,
  "Scope": ["openid", "profile", "email", "api.read"]
}

// Program.cs
builder.Services.AddAuthentication(options => {
    options.DefaultScheme = CookieAuthenticationDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = OpenIdConnectDefaults.AuthenticationScheme;
})
.AddCookie()
.AddOpenIdConnect(options => {
    var oidc = builder.Configuration.GetSection("OIDC");
    options.Authority = oidc["Authority"];
    options.ClientId = oidc["ClientId"];
    options.ClientSecret = oidc["ClientSecret"];
    options.ResponseType = oidc["ResponseType"];
    options.SaveTokens = true;
    options.Scope.Clear();
    foreach (var scope in builder.Configuration.GetSection("OIDC:Scope").Get<string[]>())
        options.Scope.Add(scope);
});

app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/secure", [Authorize] () => Results.Ok("Olá, usuário autenticado!"));
```

---

## 9. Exemplo de Cliente OIDC em React (oidc-client-ts)

```bash
npm install oidc-client-ts
```

```js
import { UserManager } from 'oidc-client-ts';

const config = {
  authority: 'https://auth.example.com/realms/demo',
  client_id: 'spa-client',
  redirect_uri: 'http://localhost:3000/callback',
  response_type: 'code',
  scope: 'openid profile email api.read',
  post_logout_redirect_uri: 'http://localhost:3000/',
};

const userManager = new UserManager(config);

// Iniciar login
document.getElementById('login').onclick = () => userManager.signinRedirect();

// Callback Handling
userManager.signinRedirectCallback().then(user => {
  console.log('Usuário:', user.profile);
});
```

---

## 10. Integração com OpenID Connect Profiles

* **OIDC Discovery** em clientes: basta informar o `authority`; a biblioteca lê `/.well-known/openid-configuration`.
* **Dynamic Client Registration** (RFC 7591) para registrar clientes em runtime.
* **Logout**: há três especificações separadas da OpenID Foundation: RP-Initiated, Front-Channel e Back-Channel Logout. (A RFC 7009 trata de outra coisa: revogação de token.)

---

## 11. Testes e Ferramentas

* **Testes de Compliance**: OpenID Conformance Test Suite.
* **OIDC Debuggers**: jwt.io, Postman.
* **Bibliotecas**: `oidc-provider` (Node.js), `Authlib` (Python), `Microsoft.Identity` (.NET).

---

## 12. Conclusão

OpenID Connect é o padrão de autenticação federada para aplicações modernas, oferecendo um protocolo leve, extensível e seguro para login único e gerenciamento de identidade. Dominar seus fluxos, endpoints e práticas de segurança garante integrações consistentes e proteções robustas em arquiteturas distribuídas.

---

## Exemplo executável: validar as claims do ID Token

A assinatura é verificada pela biblioteca com a chave do JWKS. Depois dela ainda faltam estas checagens, e esquecer uma é um erro clássico:

```python run
def validar(claims, issuer, client_id, nonce, agora, folga=60):
    aud = claims['aud'] if isinstance(claims['aud'], list) else [claims['aud']]
    if claims['iss'] != issuer:
        return 'issuer errado'
    if client_id not in aud:
        return 'token de outro cliente'
    if len(aud) > 1 and claims.get('azp') != client_id:
        return 'azp errado'
    if agora > claims['exp'] + folga:
        return 'expirado'
    if claims.get('nonce') != nonce:
        return 'nonce errado (replay)'
    return 'ok: ' + claims['sub']

base = {'iss': 'https://auth.example.com', 'sub': 'u42', 'aud': 'loja',
        'exp': 2000, 'nonce': 'n1'}
args = ('https://auth.example.com', 'loja', 'n1', 1500)

print(validar(base, *args))                      # => ok: u42
print(validar({**base, 'aud': 'outro'}, *args))  # => token de outro cliente
print(validar({**base, 'exp': 1000}, *args))     # => expirado
print(validar({**base, 'nonce': 'n0'}, *args))   # => nonce errado (replay)
```

## ID token x access token

| | ID token | Access token |
| --- | --- | --- |
| Responde | Quem fez login, quando e como | O que pode ser acessado |
| Destinatário (`aud`) | A aplicação cliente | A API |
| Formato | Sempre JWT | JWT ou opaco |
| Enviar para a API? | Não | Sim, em `Authorization: Bearer` |

## Armadilhas

- **Identificar o usuário pelo e-mail.** E-mail muda e pode ser reatribuído. A chave estável é o par `iss` + `sub`.
- **Confiar em e-mail não verificado**: confira `email_verified` antes de vincular a uma conta existente.
- **Usar o ID token para chamar APIs**: ele é destinado ao cliente.
- **Guardar tokens em `localStorage`** numa SPA: qualquer XSS lê. Um backend que mantém os tokens e entrega um cookie `HttpOnly` (padrão BFF) reduz esse risco.
- **Decodificar em vez de verificar**: colar em jwt.io mostra o conteúdo, não prova a assinatura. Não cole tokens de produção em sites.

## Referências

- [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html)
- [OpenID Connect Discovery 1.0](https://openid.net/specs/openid-connect-discovery-1_0.html)
- [Back-Channel Logout 1.0](https://openid.net/specs/openid-connect-backchannel-1_0.html)
- [Keycloak: documentação](https://www.keycloak.org/documentation)
- Veja também: [OAuth 2.0](../oauth2/oauth2.md), [JWT](../jwt/jwt.md), [SSO](../sso/sso.md)
