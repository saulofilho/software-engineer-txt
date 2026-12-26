# Linguagens para back-end

### **1. Ruby**

- **Paradigma**: Orientado a objetos puro.
- **Sintaxe**: Muito legível e expressiva (quase como pseudocódigo).
- **Uso comum**: Desenvolvimento web com Ruby on Rails.
- **Performance**: Mais lenta comparada a Go e .NET.
- **Ecossistema**: Maduro e forte em web; mercado menor que o de Python, Java e JavaScript.
- **Ideal para**: Startups, MVPs rápidos, apps web com foco em produtividade.

---

### **2. Python**

- **Paradigma**: Multi-paradigma (OO, funcional, imperativo).
- **Sintaxe**: Simples e legível.
- **Uso comum**: Ciência de dados, automação, web (Django, Flask), IA.
- **Performance**: Interpretação lenta, mas existem otimizações (Cython, PyPy).
- **Ecossistema**: Muito vasto, com bibliotecas para quase tudo.
- **Ideal para**: Scripts, data science, prototipagem, ensino, IA/ML.

---

### **3. .NET (C#)**

- **Paradigma**: Orientado a objetos, com suporte a funcional.
- **Sintaxe**: Inspirada em C, semelhante ao Java.
- **Uso comum**: Sistemas corporativos, APIs, desktop, jogos (Unity).
- **Performance**: Muito boa com o .NET Core (hoje chamado só de .NET).
- **Ecossistema**: Robusto para apps corporativos e integração com Windows.
- **Ideal para**: Empresas, sistemas grandes, apps Windows, jogos com Unity.

---

### **4. Go (Golang)**

- **Paradigma**: Procedural, com concorrência como destaque.
- **Sintaxe**: Simples e enxuta, com tipagem estática.
- **Uso comum**: Backend, APIs, sistemas distribuídos, infra (ex: Docker, Kubernetes).
- **Performance**: Alta, próxima de Java e C#; abaixo de C e Rust em cálculo puro, por causa do coletor de lixo.
- **Ecossistema**: Crescendo bastante, foco em performance e simplicidade.
- **Ideal para**: Sistemas de alta performance, microserviços, DevOps.

---

### **Resumo rápido por critérios:**

| Critério | Ruby | Python | .NET (C#) | Go |
| --- | --- | --- | --- | --- |
| Facilidade | Alta | Alta | Média | Alta |
| Velocidade | Baixa | Baixa | Alta | Muito Alta |
| Concorrência | Média | Média | Excelente | Excelente |
| Popularidade | Média | Muito alta | Alta | Alta |
| Web Dev | Excelente | Boa | Boa | Boa |
| Backend API | Boa | Boa | Excelente | Excelente |
| Data Science | Fraca | Excelente | Média | Fraca |
| Sistemas grandes | Média¹ | Média¹ | Excelente | Boa |

---

## Desenvolvimento de APIs

### **1. Go (Golang)**

- **Melhor escolha se performance é crítica**.
- Ideal para **alta concorrência**, microserviços, cloud-native.
- APIs muito rápidas e leves.
- Mais "baixo nível" que Python ou Ruby, então exige um pouco mais de código.
- Muito usado por empresas como Google, Uber, Twitch, etc.

**Prós:** Velocidade, concorrência, binários standalone.

**Contras:** Sintaxe mais rígida, menos "ergonômico" que Python/Ruby.

---

### **2. .NET (C#)**

- Excelente para APIs corporativas e sistemas complexos.
- Ótima performance com ASP.NET Core.
- Muito bom suporte a REST, GraphQL, autenticação, etc.
- Melhor escolha se o time já trabalha com C# ou precisa de integração com produtos Microsoft.

**Prós:** Performance, robustez, ferramentas empresariais.

**Contras:** Pode ser mais verboso, depende do .NET SDK.

---

### **3. Python (Flask / FastAPI / Django)**

- Melhor escolha para prototipagem rápida e quando já se usa Python (ex: IA, scripts).
- **FastAPI** é moderno, rápido, com suporte a OpenAPI, async, etc.
- Muito produtivo para APIs de pequena/média escala.

**Prós:** Rápido de desenvolver, muita documentação, grande comunidade.

**Contras:** Menor desempenho em produção (comparado a Go/.NET), pode precisar de tunagem com gunicorn/uvicorn.

---

### **4. Ruby (Ruby on Rails / Sinatra)**

- Ainda bom para APIs pequenas a médias.
- Desenvolvimento muito produtivo com Rails API mode.
- Mas está menos em alta hoje para APIs novas, exceto se já há base em Ruby.

**Prós:** Alta produtividade.

**Contras:** Performance e escalabilidade abaixo das outras opções.

---

### **Resumo prático para API**:

| Situação | Primeira opção |
| --- | --- |
| CRUD com painel, time pequeno, prazo curto | Rails ou Django |
| API que serve um modelo de IA ou dados | FastAPI |
| Regras complexas, integração com Microsoft | ASP.NET Core |
| Proxy, agente de rede, CLI, muita conexão simultânea | Go |
| O time já domina uma delas | Essa |

¹ Sistemas grandes em Ruby e Python existem (Shopify, GitHub, Instagram). O que falta em checagem estática precisa vir de testes e de ferramentas como Sorbet, RBS e mypy.

> As notas das tabelas são uma opinião geral, não medição. Para desempenho, meça **o seu** caso: numa API comum, o banco de dados pesa mais do que a linguagem.

---

## O mesmo endpoint em quatro linguagens

`GET /saudacao?nome=Ana` → `{"mensagem": "Olá, Ana"}`

```ruby
# Ruby (Sinatra)
require "sinatra"
require "json"

get "/saudacao" do
  content_type :json
  { mensagem: "Olá, #{params.fetch('nome', 'mundo')}" }.to_json
end
```

```python
# Python (FastAPI): valida e documenta sozinho em /docs
from fastapi import FastAPI

app = FastAPI()

@app.get("/saudacao")
def saudacao(nome: str = "mundo") -> dict[str, str]:
    return {"mensagem": f"Olá, {nome}"}
```

```csharp
// C# (ASP.NET Core Minimal API)
var app = WebApplication.CreateBuilder(args).Build();
app.MapGet("/saudacao", (string? nome) => new { mensagem = $"Olá, {nome ?? "mundo"}" });
app.Run();
```

```go
// Go (só a biblioteca padrão, Go 1.22+)
package main

import (
	"encoding/json"
	"net/http"
)

func main() {
	http.HandleFunc("GET /saudacao", func(w http.ResponseWriter, r *http.Request) {
		nome := r.URL.Query().Get("nome")
		if nome == "" {
			nome = "mundo"
		}
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"mensagem": "Olá, " + nome})
	})
	http.ListenAndServe(":8080", nil)
}
```

## O que todo back-end precisa ter, em qualquer linguagem

1. **Validação na borda**: recuse entrada inválida com `400` ou `422` antes de chegar à regra.
2. **Timeout em toda chamada externa.** O padrão de muitas bibliotecas é esperar para sempre.
3. **Consultas parametrizadas** e senhas com hash próprio para senha.
4. **Log estruturado** com um ID por requisição.
5. **Paginação** em toda listagem.
6. **Migrações versionadas** do banco.
7. **`/health`** e desligamento que termina as requisições em andamento.
8. **Configuração por variável de ambiente**, segredos fora do repositório.

## Referências

- [The Twelve-Factor App](https://12factor.net/pt_br/)
- [roadmap.sh: Backend](https://roadmap.sh/backend)
- [MDN: HTTP](https://developer.mozilla.org/pt-BR/docs/Web/HTTP)
- [TechEmpower: benchmarks (leia o que cada teste mede)](https://www.techempower.com/benchmarks/)
- Veja também: [APIs](../apis/apis.md), [Rails](ruby/rails/rails.md), [FastAPI](python/fast-api/fastapi.md), [.NET](c%23/dot-net.md)
