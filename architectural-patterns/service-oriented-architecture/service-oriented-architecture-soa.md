# SOA (Service-Oriented Architecture)

Organiza os sistemas de uma empresa como **serviços de negócio reutilizáveis**, com contrato publicado e independentes de plataforma. Dominou os anos 2000, junto com SOAP e o barramento corporativo (ESB).

Exemplo: em vez de cada sistema do hospital ter seu cadastro de pacientes, existe um serviço "Paciente", usado pela recepção, pelo prontuário e pelo faturamento.

## Peças

| Peça | Papel |
| --- | --- |
| **Provedor** | implementa e mantém o serviço |
| **Consumidor** | chama o serviço |
| **Contrato** | operações, formatos, prazos e regras de uso (WSDL no SOAP, OpenAPI no REST) |
| **Registro** | catálogo onde se descobre o que existe |
| **ESB** | barramento que roteia, transforma formatos e orquestra |

```text
Recepção ──┐                 ┌── Paciente (Java, Oracle)
Prontuário ┼──►  ESB  ◄──────┼── Agenda (.NET)
Portal ────┘  (roteia,       └── Faturamento (legado, arquivo)
               transforma)
```

## Princípios

1. **Contrato explícito:** o consumidor depende dele, não do código.
2. **Baixo acoplamento:** mudar por dentro não afeta quem usa.
3. **Abstração:** o serviço é uma caixa-preta.
4. **Reuso e composição:** serviços maiores montados com menores.
5. **Sem estado** entre chamadas, sempre que possível.
6. **Granularidade de negócio:** "Emitir apólice", não "atualizar coluna".

## Exemplo: tradução no barramento

O que mais se faz em um ESB: o legado entrega um formato, o consumidor espera outro.

```python run
import xml.etree.ElementTree as ET

def legado_buscar_paciente(codigo):
    return f"<PAC><COD>{codigo}</COD><NOM>SILVA, ANA</NOM><SX>F</SX></PAC>"

def paciente(codigo):
    """Serviço publicado: contrato estável, qualquer que seja o legado."""
    xml = ET.fromstring(legado_buscar_paciente(codigo))
    sobrenome, nome = xml.findtext("NOM").title().split(", ")
    return {"id": int(xml.findtext("COD")), "nome": f"{nome} {sobrenome}"}

print(paciente(7))  # => {'id': 7, 'nome': 'Ana Silva'}
```

## SOA ou microsserviços?

| | SOA | [Microsserviços](../microservices/microservices.md) |
| --- | --- | --- |
| Escopo | a empresa inteira | uma aplicação |
| Objetivo | reuso e integração | publicar com independência |
| Comunicação | ESB com lógica | "pontas inteligentes, canos burros" |
| Dados | banco muitas vezes compartilhado | um banco por serviço |
| Governança | central | cada time decide |

## Quando ainda faz sentido

Bancos, governo, saúde, indústria: muitos sistemas comprados, de épocas diferentes, que precisam conversar e não serão reescritos.

## Problemas conhecidos

- **ESB como gargalo:** toda mudança passa por um time, e a regra de negócio vai morar no barramento.
- **Reuso forçado:** um serviço que tenta servir a todos não muda sem quebrar alguém.
- **Latência** de cada salto e de cada transformação.
- **Segurança:** o serviço interno também precisa de autenticação. Veja [OAuth 2](../../auth/oauth2/oauth2.md).

Para expor um legado hoje, um **API gateway** com adaptadores pequenos costuma bastar.

## Referências

- [AWS: o que é SOA](https://aws.amazon.com/pt/what-is/service-oriented-architecture/)
- [The Open Group: SOA Reference Architecture](https://www.service-architecture.com/articles/web-services/service-oriented-architecture-soa-definition.html)
- [Service Oriented Ambiguity (Martin Fowler)](https://martinfowler.com/bliki/ServiceOrientedAmbiguity.html)
