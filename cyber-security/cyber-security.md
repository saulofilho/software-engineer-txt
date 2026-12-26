# Guia Completo de Cybersecurity

Este guia aborda, em nível avançado, o **cybersecurity** (segurança da informação e cibernética), cobrindo conceitos fundamentais, ameaças, frameworks, controles técnicos e administrativos, além de práticas recomendadas para proteger ativos digitais.

---

## 1. Introdução e Objetivos

* **Definição**: conjunto de práticas e tecnologias para proteger sistemas, redes e dados contra acessos não autorizados, ataques e vulnerabilidades.
* **Objetivos principais (CIA)**:

  * **Confidencialidade**: garantir que informação seja acessível apenas a quem autorizado.
  * **Integridade**: assegurar que dados não sejam alterados de forma não autorizada.
  * **Disponibilidade**: manter sistemas e dados acessíveis quando necessário.

---

## 2. Conceitos e Terminologia

| Termo               | Descrição                                                          |
| ------------------- | ------------------------------------------------------------------ |
| **Vetor de Ameaça** | Modo pelo qual um atacante explora vulnerabilidade.                |
| **Vulnerabilidade** | Fraqueza em sistema que pode ser explorada.                        |
| **Exploit**         | Código ou técnica que aproveita vulnerabilidade.                   |
| **Malware**         | Software malicioso (vírus, trojan, ransomware).                    |
| **APT**             | Ameaça Persistente Avançada: ataque prolongado e direcionado.      |
| **Phishing**        | Engenharia social via e-mail ou sites falsos.                      |
| **Zero Trust**      | Estar na rede interna não dá confiança: cada acesso é verificado.  |

---

## 3. Panorama de Ameaças

* **Malware**: vírus, worms, trojans, ransomware, spyware.
* **Ataques de rede**: DDoS, Man-in-the-Middle, ARP Poisoning.
* **Aplicações Web**: injeção SQL, XSS, CSRF, deserialização insegura.
* **Engenharia Social**: phishing, spear-phishing, BEC (Business Email Compromise).
* **Insider Threats**: colaboradores mal-intencionados ou descuidados.
* **Ameaças emergentes**: ataques a IoT, cadeia de suprimentos (supply chain), deepfakes.

---

## 4. Frameworks e Normas

* **ISO/IEC 27001**: sistema de gestão de segurança da informação (SGSI).
* **NIST Cybersecurity Framework (CSF)**: governar, identificar, proteger, detectar, responder, recuperar (a função "governar" entrou na versão 2.0, de 2024).
* **CIS Controls**: 18 controles (eram 20 até a versão 7) para defesa cibernética.
* **PCI DSS**: segurança de dados de cartões de pagamento.
* **LGPD e GDPR**: proteção de dados pessoais e privacidade.

---

## 5. Gestão de Riscos

1. **Identificação**: mapear ativos, ameaças e vulnerabilidades.
2. **Avaliação**: análise qualitativa e quantitativa de risco (probabilidade × impacto).
3. **Tratamento**: mitigação (controles), transferência (seguros), aceitação, eliminação.
4. **Monitoramento**: revisar métricas e indicadores de risco (KRIs).

---

## 6. Arquitetura de Segurança

* **Defesa em Profundidade**: múltiplas camadas de controles (perímetro, rede, host, aplicação).
* **Zonificação**: segmentação de rede (VLANs, DMZs).
* **Zero Trust**: autenticar e autorizar sempre, princípio do menor privilégio.
* **Segurança em Camadas**: física, lógica, aplicações, dados.

---

## 7. Segurança de Redes

* **Firewalls** (stateful, WAF) para filtrar tráfego.
* **IDS/IPS**: detectar e prevenir intrusões.
* **VPN e TLS**: criptografia de trânsito.
* **Segmentação**: ACLs, microsegmentação (SDN).
* **Network Access Control (NAC)**: controlar dispositivos na rede.

---

## 8. Segurança de Aplicações

* **OWASP Top 10**: lista dos riscos mais críticos em aplicações web (edição de 2025 na seção abaixo).
* **SAST/DAST**: análise estática e dinâmica de código.
* **DevSecOps**: integrar segurança no ciclo CI/CD.
* **Review de Código Seguro**: checklists e pair programming.

---

## 9. Criptografia

* **Simétrica** (AES, ChaCha20; DES e 3DES são obsoletos) e **Assimétrica** (RSA, ECC).
* **Hashing**: SHA-2/3 para integridade; Argon2id, scrypt ou bcrypt para senhas (nunca SHA puro).
* **PKI**: certificados x.509, autoridade certificadora (CA).
* **TLS/HTTPS**: proteger comunicação web.
* **Encriptação de Dados em Repouso**: EFS, BitLocker, criptografia de disco.

---

## 10. Gestão de Identidade e Acesso (IAM)

* **Autenticação Multifator (MFA)**: TOTP, passkeys / FIDO2 (resistentes a phishing).
* **Single Sign-On (SSO)**: SAML, OAuth2/OIDC.
* **RBAC/ABAC**: controle de acesso baseado em papéis ou atributos.
* **Privileged Access Management (PAM)**: cofre de credenciais sensíveis.

---

## 11. Segurança em Cloud

* **Shared Responsibility Model**: divisão de responsabilidades CSP vs cliente.
* **CSPM**: Cloud Security Posture Management para detectar configurações inseguras.
* **CASB**: Cloud Access Security Broker para controlar uso de SaaS.
* **Segurança de Containers**: image scanning, runtime protection, Kubernetes RBAC.

---

## 12. Monitoramento e Detecção

* **SIEM**: agregação de logs, correlação de eventos (Splunk, ELK, QRadar).
* **SOAR**: orquestração e automação de resposta a incidentes.
* **Threat Intelligence**: feeds de IOC (Indicators of Compromise).
* **CTI**: análise proativa de ameaças.

---

## 13. Resposta a Incidentes e Forense

1. **Plano de Resposta**: playbooks e times (CSIRT/CERT).
2. **Detecção e Contenção**: isolar sistemas, recolher evidências.
3. **Erradicação e Recuperação**: eliminar malware, restaurar backups.
4. **Análise Forense**: coleta de artefatos, timeline, relatório.

---

## 14. Conformidade e Auditoria

* **Auditorias Internas/Externas**: pentests, fuzzing, compliance reviews.
* **Certificações**: ISO 27001, SOC 2, PCI DSS.
* **Governança**: políticas, procedimentos, treinamento.

---

## 15. Boas Práticas e Recomendações

1. **Atualizações e Patch Management**: processos automatizados.
2. **Backup e Disaster Recovery**: testes regulares de restauração.
3. **Treinamento e Conscientização**: phishing simulado, CTFs internos.
4. **Red Team/Blue Team**: exercícios de adversarial e defesa.
5. **Segurança por Design (Security by Design)**: incorporar requisitos de segurança desde o início.

---

## 16. Conclusão

A segurança cibernética é uma disciplina multidisciplinar que exige abordagem integrada de pessoas, processos e tecnologia. Implementar controles robustos, manter vigilância contínua e evoluir com as ameaças é fundamental para proteger ativos e minimizar riscos.

---

## OWASP Top 10:2025

| # | Risco | Defesa em uma linha |
| --- | --- | --- |
| A01 | Broken Access Control (inclui SSRF) | Negar por padrão e checar o dono do recurso no servidor |
| A02 | Security Misconfiguration | Configuração versionada, sem padrões de fábrica |
| A03 | Software Supply Chain Failures | Lockfile, dependências verificadas, CI com privilégio mínimo |
| A04 | Cryptographic Failures | TLS em tudo, algoritmos atuais, chaves fora do código |
| A05 | Injection (inclui XSS) | Consultas parametrizadas e escape conforme o contexto |
| A06 | Insecure Design | Modelar ameaças antes de escrever código |
| A07 | Authentication Failures | MFA, limite de tentativas, sessões bem geridas |
| A08 | Software or Data Integrity Failures | Assinar artefatos; não desserializar dado não confiável |
| A09 | Security Logging and Alerting Failures | Registrar eventos de segurança **e** alertar alguém |
| A10 | Mishandling of Exceptional Conditions | Falhar fechado: erro na checagem significa acesso negado |

## Exemplo executável: injeção de SQL e a correção

```python run
import sqlite3
db = sqlite3.connect(':memory:')
db.execute('CREATE TABLE users (nome TEXT, senha_hash TEXT)')
db.execute("INSERT INTO users VALUES ('ana', 'x')")

entrada = "ninguem' OR '1'='1"

# Vulnerável: a entrada vira parte do comando
inseguro = db.execute(f"SELECT nome FROM users WHERE nome = '{entrada}'").fetchall()
print(inseguro)  # => [('ana',)]

# Correto: a entrada é sempre um valor
seguro = db.execute('SELECT nome FROM users WHERE nome = ?', (entrada,)).fetchall()
print(seguro)    # => []
```

## Exemplo executável: guardar senha

```python run
import hashlib, hmac, os

def gerar(senha):
    sal = os.urandom(16)
    return sal, hashlib.scrypt(senha.encode(), salt=sal, n=2**14, r=8, p=1)

def confere(senha, sal, guardado):
    calculado = hashlib.scrypt(senha.encode(), salt=sal, n=2**14, r=8, p=1)
    return hmac.compare_digest(calculado, guardado)

a, b = gerar('correta'), gerar('correta')
print(a[1] == b[1])              # => False
print(confere('correta', *a))    # => True
print(confere('errada', *a))     # => False
```

A mesma senha gera hashes diferentes por causa do sal, então uma tabela pronta não ajuda o atacante. A função é lenta de propósito. O exemplo usa parâmetros leves para rodar rápido; em produção siga os valores da OWASP.

## Modelagem de ameaças em quatro perguntas

1. **O que estamos construindo?** Um diagrama simples do fluxo de dados basta.
2. **O que pode dar errado?** Use STRIDE: falsificação de identidade, adulteração, repúdio, vazamento, negação de serviço, elevação de privilégio.
3. **O que vamos fazer a respeito?** Mitigar, eliminar, transferir ou aceitar, por escrito.
4. **Fizemos um bom trabalho?** Revisar quando o desenho mudar.

## Armadilhas

- **Comprar ferramenta antes de fazer o básico**: atualização, MFA, backup testado e inventário evitam boa parte dos incidentes.
- **Backup que nunca foi restaurado** ou que fica acessível pela mesma credencial que o ransomware roubou.
- **Segredo que entrou no Git**: apagar o commit não basta. Revogue e gere outro.
- **Testar sistema de terceiros sem autorização por escrito**: é crime no Brasil (Lei 12.737/2012), mesmo com boa intenção.

## Referências

- [OWASP Top 10:2025](https://owasp.org/Top10/2025/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [NIST Cybersecurity Framework 2.0](https://www.nist.gov/cyberframework)
- [CIS Critical Security Controls](https://www.cisecurity.org/controls)
- [CERT.br: Cartilha de Segurança](https://cartilha.cert.br/)
- Veja também: [WAF](../iac-Infrastructure-as-code/web-application-firewall/web-application-firewall.md), [LGPD](../lgpd/lgpd.md), [IAM](../auth/identity-access-management/iam.md)
