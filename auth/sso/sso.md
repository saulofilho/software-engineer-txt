# Guia Completo de Single Sign‑On (SSO)

Este guia aborda, em nível avançado, o **SSO (Single Sign‑On)**: conceitos, arquiteturas, protocolos (SAML, OAuth2/OIDC, Kerberos, CAS), componentes, fluxos, implementação em aplicações e boas práticas.

---

## 1. O que é SSO?

* **Single Sign‑On** permite que um usuário se autentique uma única vez (login) e obtenha acesso a múltiplos sistemas sem nova autenticação.
* **Benefícios**:

  * Reduz fricção de login e melhora experiência do usuário.
  * Centraliza controle de identidade e políticas de segurança.
  * Facilita gerenciamento de credenciais e auditoria.

---

## 2. Componentes Principais

* **Identity Provider (IdP)**: serviço que autentica usuários e emite tokens/assertions.
* **Service Provider (SP)** / **Relying Party (RP)**: aplicações que confiam no IdP para autenticar.
* **User Agent**: normalmente um navegador ou cliente que transita tokens/assertions.
* **Tokens/Assertions**: credenciais de SSO (JWT, SAML assertion, Kerberos ticket).

---

## 3. Protocolos de SSO

### 3.1 SAML 2.0 (Security Assertion Markup Language)

* **XML‑based** para troca de autenticação/atributos.
* **Fluxo básico (Web Browser SSO)**:

  1. Usuário tenta acessar SP.
  2. SP redireciona para IdP `/SAML2/SSO/Redirect?SAMLRequest=…`.
  3. IdP autentica usuário, gera `<Assertion>` e envia ao SP via POST form.
  4. SP valida assinatura, extrai atributos e cria sessão.
* **Perfis**: Web Browser SSO, Single Logout.

### 3.2 OAuth2 + OpenID Connect

* **OIDC** adiciona autenticação ao OAuth2.
* **Authorization Code Flow** (com PKCE em SPAs): recomendado para SSO moderno.
* **JWT ID Token** carrega claims de identidade.

### 3.3 Kerberos (SPNEGO)

* **Ticket‑Granting Ticket (TGT)** e **Service Tickets**.
* **SPNEGO/GSSAPI** para SSO em ambientes corporativos (Windows AD).
* Integrado a HTTP via **Negotiate** header no navegador.

### 3.4 CAS (Central Authentication Service)

* Protocolo simples baseado em tickets.
* **Fluxo**:

  1. SP redireciona para `/cas/login?service=…`.
  2. IdP CAS autentica e gera `TGT`, depois `ST` (Service Ticket).
  3. SP valida `ST` em `/cas/serviceValidate`.

---

## 4. Fluxos de Autenticação SSO

| Protocolo       | Perfil / Flow                   | Token / Assertion            |
| --------------- | ------------------------------- | ---------------------------- |
| SAML 2.0        | Web Browser SSO                 | SAML Assertion (XML), signed |
| OAuth2 + OIDC   | Authorization Code + PKCE       | JWT ID Token + Access Token  |
| Kerberos SPNEGO | Negotiate HTTP Challenge        | Kerberos Service Ticket      |
| CAS             | Ticket‑Granting, Service Ticket | CAS Ticket                   |

---

## 5. Implementação de IdP

### 5.1 Keycloak (Open Source)

* Suporta SAML, OIDC, LDAP, Kerberos.
* **Instalação rápida via Docker**:

  ```bash
  docker run -p 8080:8080 quay.io/keycloak/keycloak:latest start-dev
  ```
* **Configurar Realm, Clients, Mappers** no console admin.

### 5.2 Okta / Auth0 / Microsoft Entra ID

* Serviços SaaS com suporte SAML, OIDC.
* Configuração via dashboards para aplicativos (SP/RP).
* Gerenciamento de usuários, grupos e políticas de acesso.

---

## 6. Integração em Aplicações

### 6.1 Java (Spring Security)

#### SAML

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
  @Bean
  SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http
      .authorizeHttpRequests(a -> a.anyRequest().authenticated())
      .saml2Login(Customizer.withDefaults());
    return http.build();
  }
}
```

#### OIDC

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
  @Bean
  SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http
      .authorizeHttpRequests(a -> a.anyRequest().authenticated())
      .oauth2Login(Customizer.withDefaults());
    return http.build();
  }
}
```

> `WebSecurityConfigurerAdapter` e `authorizeRequests`, comuns em tutoriais antigos, foram substituídos por `SecurityFilterChain` e `authorizeHttpRequests`.

### 6.2 .NET (ASP.NET Core)

```csharp
builder.Services.AddAuthentication(options => {
  options.DefaultScheme = CookieAuthenticationDefaults.AuthenticationScheme;
  options.DefaultChallengeScheme = OpenIdConnectDefaults.AuthenticationScheme;
})
.AddCookie()
.AddOpenIdConnect();

app.UseAuthentication();
app.UseAuthorization();
```

### 6.3 Node.js (Passport.js)

```js
// npm install passport @node-saml/passport-saml
const fs = require('node:fs');
const passport = require('passport');
const { Strategy: SamlStrategy } = require('@node-saml/passport-saml');

passport.use(new SamlStrategy(
  {
    callbackUrl: 'https://app.example.com/login/callback',
    entryPoint: 'https://idp.example.com/sso',
    issuer: 'my-app-issuer',
    idpCert: fs.readFileSync('idp-public.cert', 'utf-8'),
    wantAssertionsSigned: true,
  },
  (profile, done) => done(null, profile), // login
  (profile, done) => done(null, profile), // logout
));
```

### 6.4 JavaScript SPA (oidc-client-ts)

```js
import { UserManager } from 'oidc-client-ts';
const mgr = new UserManager({
  authority: 'https://idp/', client_id: 'spa', redirect_uri: 'https://app/callback', response_type: 'code', scope: 'openid profile'
});
mgr.signinRedirect();
```

---

## 7. Single Logout (SLO)

* **SAML SLO** via redirect/POST para `/slo` endpoints.
* **OIDC RP-Initiated Logout**: RP chama `/logout?post_logout_redirect_uri=…&id_token_hint=…`.
* **CAS Logout**: `/cas/logout?service=…` para limpar sessão no SP.

---

## 8. Segurança e Considerações

1. **Validate Assertions/Tokens**: assinatura, timestamps, audience.
2. **Use HTTPS** sempre.
3. **Proteja Endpoints de Logout** contra CSRF.
4. **Gerencie Sessões**: back‑channel logout e limpeza de cookies.
5. **Configure Time Skew** mínimo para validação de timestamps.

---

## 9. Boas Práticas

1. **Escolha o protocolo** adequado ao caso de uso (SAML vs OIDC).
2. **Centralize autenticação** em um IdP confiável.
3. **Implante redundância** no IdP (cluster, alta disponibilidade).
4. **Monitore** métricas de autenticação e falhas.
5. **Audite** logs de login e SLO.
6. **Eduque** equipes sobre fluxos e segurança de SSO.

---

## 10. Conclusão

SSO melhora a experiência do usuário e consolida políticas de segurança em aplicações federadas. Dominar protocolos como SAML, OIDC e Kerberos e suas implementações garante integrações seguras e escaláveis em ambientes corporativos.

---

## Exemplo executável: por que o segundo app não pede senha

O segredo do SSO é a sessão que o **IdP** mantém. O segundo app também redireciona, mas o IdP já conhece o navegador e responde na hora:

```python run
class IdP:
    def __init__(self):
        self.sessoes = {}
        self.logins = 0

    def autorizar(self, navegador, app):
        if navegador not in self.sessoes:
            self.logins += 1
            self.sessoes[navegador] = 'ana'
            como = 'pediu senha'
        else:
            como = 'sessão existente'
        return f'{app}: {self.sessoes[navegador]} ({como})'

idp = IdP()
print(idp.autorizar('firefox-da-ana', 'email'))   # => email: ana (pediu senha)
print(idp.autorizar('firefox-da-ana', 'agenda'))  # => agenda: ana (sessão existente)
print(idp.logins)                                 # => 1
```

Cada app ainda mantém a **própria** sessão. Por isso sair de um app não sai dos outros, e o logout único (SLO) é um problema separado.

## SAML ou OIDC?

| | SAML 2.0 | OpenID Connect |
| --- | --- | --- |
| Formato | XML assinado | JSON / JWT |
| Forte em | SaaS corporativo e legado | Web moderna, SPA, app móvel, APIs |
| App nativo | Difícil | Natural, com PKCE |
| Projeto novo | Só se o cliente exigir | Escolha padrão |

## Armadilhas

- **Desligar funcionário só no IdP** e esquecer as sessões abertas nos apps: use sessões curtas, back-channel logout ou SCIM.
- **Validar XML de SAML por conta própria**: ataques de *signature wrapping* exploram isso. Use biblioteca mantida e atualizada.
- **IdP como ponto único de falha**: se ele cai, ninguém entra em nada. Planeje alta disponibilidade e uma conta de emergência guardada com cuidado.
- **`RelayState` ou `returnTo` sem validação**: vira redirecionamento aberto.

## Referências

- [SAML 2.0: visão técnica (OASIS)](https://docs.oasis-open.org/security/saml/Post2.0/sstc-saml-tech-overview-2.0.html)
- [OWASP: SAML Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SAML_Security_Cheat_Sheet.html)
- [Spring Security: SAML 2.0 Login](https://docs.spring.io/spring-security/reference/servlet/saml2/login/index.html)
- Veja também: [OpenID Connect](../openid-connect/openid.md), [OAuth 2.0](../oauth2/oauth2.md), [IAM](../identity-access-management/iam.md)
