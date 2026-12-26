# Guia Completo de OAuth 2.0

Este documento apresenta, em nível avançado, todos os aspectos essenciais do **OAuth 2.0**: conceitos, fluxos de autorização, componentes, segurança, exemplos práticos e implementação de servidor e cliente.

---

## 1. Conceitos Fundamentais

* **OAuth 2.0** é um protocolo de autorização que permite que aplicações de terceiros obtenham acesso limitado a recursos protegidos em nome de um usuário, sem expor credenciais (usuário/senha).
* **Terminologia**:

  * **Resource Owner**: usuário que possui dados.
  * **Client**: aplicação que solicita autorização.
  * **Authorization Server**: emite tokens após autenticação e consentimento.
  * **Resource Server**: API que protege recursos e valida tokens.
  * **Access Token**: credencial de acesso a recursos.
  * **Refresh Token**: usado para obter novos access tokens sem intervenção do usuário.
  * **Scopes**: delimitam permissões solicitadas.

---

## 2. Fluxos (Grant Types)

### 2.1 Authorization Code (com PKCE para clientes públicos)

1. Cliente redireciona Resource Owner para `/authorize?response_type=code&client_id=...&redirect_uri=...&scope=...&code_challenge=...&code_challenge_method=S256`.
2. Usuário autentica e consente.
3. Authorization Server redireciona para `redirect_uri?code=...`.
4. Cliente troca código por token em `/token` com `grant_type=authorization_code`, incluindo `code_verifier` (PKCE).

**PKCE** (Proof Key for Code Exchange) previne interceptação de código em clientes móveis/SPAs públicos.

### 2.2 Client Credentials

* Fluxo máquina-a-máquina.
* Cliente usa `grant_type=client_credentials` em `/token`.
* Obtém access token sem usuário.

### 2.3 Resource Owner Password Credentials (ROPC) *\[Desencorajado]*

* Cliente obtém nome e senha do usuário e envia a `/token` com `grant_type=password`.
* Deve ser evitado, pois expõe credenciais.

### 2.4 Implicit Flow *\[Obsoleto]*

* Sem code exchange (uso direto de token no redirect).
* Substituído por Authorization Code + PKCE.

### 2.5 Device Authorization Grant (Device Flow)

* Para dispositivos sem browser: cliente apresenta `user_code` e `verification_uri`.
* Usuário autoriza em outro dispositivo; cliente polled `/token` com `grant_type=urn:ietf:params:oauth:grant-type:device_code`.

---

## 3. Endpoints Padrão

* **Authorization Endpoint**: recebe requests de autorização (`/authorize`).
* **Token Endpoint**: troca código por token e renova tokens (`/token`).
* **Revocation Endpoint** (RFC 7009): revoga tokens (`/revoke`).
* **Introspection Endpoint** (RFC 7662): validação de token (`/introspect`).
* **UserInfo Endpoint** (OpenID Connect): fornece dados do usuário autenticado.

---

## 4. Access Tokens e Formatos

* **Bearer Tokens**: formato simples, enviado no header: `Authorization: Bearer <token>`.
* **JWT Access Tokens**:

  * Contêm `iss`, `sub`, `aud`, `exp`, `iat`, `scope`.
  * Assinados (HS256, RS256).

**Exemplo de JWT payload**:

```json
{
  "iss":"https://auth.example.com/",  
  "sub":"user123",               
  "aud":"api.example.com",       
  "exp":1700000000,               
  "scope":"read write"
}
```

---

## 5. Segurança e Melhores Práticas

1. **Usar TLS** para todos endpoints.
2. **Implementar PKCE** para Authorization Code.
3. **Configurar `redirect_uri` exatas** (não curingas).
4. **Escopos mínimos necessários** (princípio de menor privilégio).
5. **Short-lived tokens** e uso de **refresh tokens** com revogação.
6. **Revoke** e **introspect** tokens inválidos ou comprometidos.
7. **Proteção contra CSRF** no fluxo de autorização (`state` parameter).
8. **Armazenar tokens** com segurança no cliente (HttpOnly cookies para web apps, armazenamento protegido em mobile).

---

## 6. Exemplo de Servidor OAuth 2.0 com Node.js (Express)

```js
// npm install express @node-oauth/express-oauth-server
const express = require('express');
const OAuthServer = require('@node-oauth/express-oauth-server');

const app = express();
app.use(express.urlencoded({ extended: false })); // /token recebe form-urlencoded

const oauth = new OAuthServer({
  model: require('./model.js'),
  accessTokenLifetime: 15 * 60,
});

app.post('/token', oauth.token());
app.get('/secure', oauth.authenticate(), (req, res) => {
  res.json({ message: 'Acesso liberado', user: res.locals.oauth.token.user });
});

app.listen(3000);
```

> Não aceite access token na query string (`?access_token=`): ele vaza em logs, histórico e cabeçalho `Referer`. Em produção, prefira um servidor pronto (Keycloak, Auth0, Entra ID) a escrever o seu.

* **Model.js** implementa interface para `getClient`, `saveToken`, `getAccessToken`, `getUser`.

---

## 7. Exemplo de Cliente OAuth 2.0 em Python (Requests)

```python
import base64, hashlib, secrets
from urllib.parse import urlencode

import requests

client_id = 'my-client'
redirect_uri = 'https://app.example.com/callback'
auth_endpoint = 'https://auth.example.com/authorize'
token_endpoint = 'https://auth.example.com/token'

# 1. Valores únicos por tentativa de login; guarde-os na sessão do usuário
state = secrets.token_urlsafe(32)
verifier = secrets.token_urlsafe(64)
digest = hashlib.sha256(verifier.encode()).digest()
challenge = base64.urlsafe_b64encode(digest).rstrip(b'=').decode()

query = urlencode({
    'response_type': 'code', 'client_id': client_id, 'redirect_uri': redirect_uri,
    'scope': 'read write', 'state': state,
    'code_challenge': challenge, 'code_challenge_method': 'S256',
})
print('Visite:', f'{auth_endpoint}?{query}')

# 2. No callback: o state devolvido tem de ser o que você gerou
if not secrets.compare_digest(input('state recebido: '), state):
    raise SystemExit('state diferente: possível CSRF')

resp = requests.post(token_endpoint, timeout=10, data={
    'grant_type': 'authorization_code', 'code': input('code recebido: '),
    'redirect_uri': redirect_uri, 'client_id': client_id,
    'code_verifier': verifier,
})
resp.raise_for_status()
tokens = resp.json()   # nunca imprima nem registre o token em log
```

---

## 8. Frameworks e Bibliotecas

| Plataforma  | Servidor OAuth 2.0           | Cliente OAuth 2.0              |
| ----------- | ---------------------------- | ------------------------------ |
| **Node.js** | @node-oauth/oauth2-server, oidc-provider | simple-oauth2, passport-oauth2 |
| **Python**  | oauthlib, Authlib            | requests-oauthlib, Authlib     |
| **Java**    | Spring Authorization Server  | Spring Security OAuth2 Client  |
| **.NET**    | Duende IdentityServer, OpenIddict  | Microsoft.Identity.Web         |
| **Go**      | go-oauth2                    | oauth2 (golang.org/x/oauth2)   |

---

## 9. Integração com OpenID Connect

* **OIDC** estende OAuth 2.0 para autenticação (login).
* Usa **ID Token** (JWT) com claims `iss`, `sub`, `aud`, `exp`, `nonce`.
* Define endpoints adicionais: `/userinfo`, `/.well-known/openid-configuration`.

---

## 10. Testes e Ferramentas

* **Servidor local de teste**: Keycloak em Docker, para exercitar os fluxos sem depender de um provedor real.
* **Postman / Insomnia**: suporte a OAuth 2.0 flows para testes manuais.
* **Conformidade**: a suíte da OpenID Foundation testa servidores e clientes OIDC/FAPI (<https://openid.net/certification/>).

---

## Conclusão

OAuth 2.0 é o padrão de fato para autorização em aplicações modernas. Compreender seus fluxos, endpoints e melhores práticas de segurança (PKCE, TLS, scoping) é essencial para proteger APIs e experiências de usuário seguras em diversos clientes e plataformas.

---

## Exemplo executável: PKCE por dentro

O cliente guarda o `verifier` e envia só o hash dele. Quem interceptar o `code` não consegue trocá-lo por token, porque não tem o `verifier`. Os valores são os do apêndice B da RFC 7636:

```python run
import base64, hashlib, hmac

def challenge(verifier):
    digest = hashlib.sha256(verifier.encode('ascii')).digest()
    return base64.urlsafe_b64encode(digest).rstrip(b'=').decode()

verifier = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'
guardado_pelo_servidor = challenge(verifier)
print(guardado_pelo_servidor)  # => E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM

def trocar_code(verifier_recebido):
    ok = hmac.compare_digest(challenge(verifier_recebido), guardado_pelo_servidor)
    return 'token emitido' if ok else 'invalid_grant'

print(trocar_code(verifier))            # => token emitido
print(trocar_code('chute-do-atacante')) # => invalid_grant
```

## Qual fluxo usar

| Situação | Fluxo |
| --- | --- |
| Web com backend, SPA ou app móvel | Authorization Code + PKCE |
| Serviço falando com serviço, sem usuário | Client Credentials |
| TV, CLI, dispositivo sem teclado | Device Authorization Grant |
| Implicit ou senha do usuário (ROPC) | Não use em sistema novo |

A RFC 9700 (2025) consolida essas recomendações: PKCE para clientes públicos (e recomendado para todos), `redirect_uri` comparada por igualdade exata, nada de Implicit e nada de ROPC.

## Armadilhas

- **Usar OAuth como login.** Um access token diz o que o cliente pode fazer, não quem está logado. Para login, use [OpenID Connect](../openid-connect/openid.md).
- **`state` fixo** (como `xyz`): perde a função de proteger contra CSRF. Gere um por tentativa.
- **Segredo em SPA ou app móvel**: todo mundo consegue ler. Esses clientes são públicos; use PKCE.
- **Refresh token sem rotação** em cliente público: um vazamento vale até a expiração. Rotacione a cada uso e revogue a família se um token antigo reaparecer.
- **Não validar `aud`** na API: um token emitido para outro serviço seria aceito.

## Referências

- [RFC 6749: OAuth 2.0](https://www.rfc-editor.org/rfc/rfc6749)
- [RFC 7636: PKCE](https://www.rfc-editor.org/rfc/rfc7636)
- [RFC 9700: Best Current Practice for OAuth 2.0 Security](https://www.rfc-editor.org/rfc/rfc9700)
- [RFC 8628: Device Authorization Grant](https://www.rfc-editor.org/rfc/rfc8628)
- Veja também: [JWT](../jwt/jwt.md), [SSO](../sso/sso.md), [IAM](../identity-access-management/iam.md)
