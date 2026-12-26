# Model Context Protocol (MCP)

Padrão aberto para ligar aplicações de IA a ferramentas e dados. Um servidor escrito uma vez serve a qualquer cliente compatível. Criado pela Anthropic em novembro de 2024.

Sem um padrão, M aplicações e N sistemas pedem M × N integrações. Com ele, M + N.

> Este estudo segue a especificação **2026-07-28**, que mudou bastante o protocolo. Muitos tutoriais ainda mostram a versão anterior: veja [o que mudou](#o-que-mudou-em-2026-07-28).

## Papéis

```text
┌──────────── Host (app de IA) ───────────┐
│  modelo ◄─► cliente MCP ────────────────┼──► servidor MCP ──► GitHub, banco, arquivos
│             cliente MCP ────────────────┼──► outro servidor
└─────────────────────────────────────────┘
```

- **Host:** o aplicativo que a pessoa usa. Controla permissões.
- **Cliente:** uma ligação com um servidor.
- **Servidor:** oferece as capacidades.

## O que um servidor oferece

| Tipo | Quem decide usar | Exemplo |
| --- | --- | --- |
| **Tools** | o modelo | `criar_issue` |
| **Resources** | a aplicação | conteúdo de um arquivo |
| **Prompts** | a pessoa | um comando pronto, como "revisar PR" |

## Transportes

- **stdio:** o cliente inicia o servidor como processo local e troca linhas de JSON. O mais simples.
- **Streamable HTTP:** cada mensagem é um POST para um endereço; a resposta vem em JSON ou como fluxo SSE. Para servidores remotos, com OAuth.

As mensagens seguem **JSON-RPC 2.0**.

## Uma chamada

```json
{
  "jsonrpc": "2.0", "id": 2, "method": "tools/call",
  "params": {
    "name": "buscar_pedido",
    "arguments": { "id": 42 },
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
}
```

```json
{
  "jsonrpc": "2.0", "id": 2,
  "result": {
    "resultType": "complete",
    "content": [{ "type": "text", "text": "Pedido 42: enviado" }],
    "isError": false
  }
}
```

## O núcleo de um servidor

Só para enxergar o protocolo. Em um projeto real, use o SDK oficial.

```python run
import json

PEDIDOS = {42: "enviado"}
TOOLS = [{
    "name": "buscar_pedido",
    "description": "Devolve a situação de um pedido pelo número.",
    "inputSchema": {"type": "object", "properties": {"id": {"type": "integer"}}, "required": ["id"]},
}]
CACHE = {"ttlMs": 300000, "cacheScope": "public"}

def tratar(req):
    metodo, params = req["method"], req.get("params", {})
    if metodo == "server/discover":
        return {"supportedVersions": ["2026-07-28"], "capabilities": {"tools": {}}, **CACHE}
    if metodo == "tools/list":
        return {"tools": TOOLS, **CACHE}
    if metodo == "tools/call":
        situacao = PEDIDOS.get(params["arguments"]["id"])
        texto = f"Pedido: {situacao}" if situacao else "Pedido não encontrado. Confira o número."
        return {"content": [{"type": "text", "text": texto}], "isError": situacao is None}
    raise LookupError(metodo)

def responder(linha):
    req = json.loads(linha)
    base = {"jsonrpc": "2.0", "id": req["id"]}
    try:
        return {**base, "result": {"resultType": "complete", **tratar(req)}}
    except LookupError:
        return {**base, "error": {"code": -32601, "message": "método desconhecido"}}

def chamar(metodo, **params):
    return responder(json.dumps({"jsonrpc": "2.0", "id": 1, "method": metodo, "params": params}))

print(chamar("tools/list")["result"]["tools"][0]["name"])                        # => buscar_pedido
r = chamar("tools/call", name="buscar_pedido", arguments={"id": 7})["result"]
print(r["isError"], r["content"][0]["text"])  # => True Pedido não encontrado. Confira o número.
print(chamar("initialize")["error"]["code"])                                    # => -32601
```

Repare que um pedido inexistente é **resultado com `isError`**, não erro de protocolo: assim o modelo lê a mensagem e pode corrigir.

## Boas ferramentas

- **Descrição** escrita para quem nunca viu o sistema: quando usar e quando não.
- Uma ferramenta por **tarefa** ("agendar reunião"), não por endpoint.
- Respostas curtas, com paginação: tudo vai para o contexto do modelo.
- Erros que dizem **como corrigir**.
- Anotações `readOnlyHint` e `destructiveHint` ajudam o cliente a pedir confirmação. São dicas, não garantia de segurança.

## Segurança

- **Prompt injection:** o texto que a ferramenta devolve pode trazer ordens escondidas. O perigo é juntar, na mesma sessão, dado privado + conteúdo não confiável + saída para a internet.
- **Descrição envenenada:** um servidor malicioso manipula o modelo pela própria descrição. Instale só os de confiança e fixe a versão.
- **Permissão mínima:** token restrito, somente leitura quando der.
- **Não repasse tokens:** o servidor deve aceitar só tokens emitidos para ele.
- Confirmação humana para ações que não se desfazem.

## O que mudou em 2026-07-28

| Antes (2025-11-25) | Agora |
| --- | --- |
| `initialize` + `notifications/initialized` | removido: cada requisição leva versão e capacidades em `_meta` |
| Sessão, com `Mcp-Session-Id` | sem sessão; estado entre chamadas vai em identificador explícito, como argumento |
| Servidor pedia dados ao cliente no meio | devolve `resultType: "input_required"`, e o cliente repete com as respostas |
| GET com SSE para avisos | `subscriptions/listen` |
| *Tasks* experimentais no núcleo | extensão oficial |
| *Roots*, *sampling* e *logging* | marcados como obsoletos |

Há também o `server/discover`, obrigatório no servidor e opcional para o cliente. Um servidor sem estado cabe atrás de um load balancer comum. SDKs e clientes adotam a versão nova aos poucos: confira o que o seu suporta.

## Referências

- [Especificação](https://modelcontextprotocol.io/specification/2026-07-28)
- [Mudanças da versão](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [SDKs oficiais](https://modelcontextprotocol.io/docs/sdk)
- [Servidores de referência](https://github.com/modelcontextprotocol/servers)
