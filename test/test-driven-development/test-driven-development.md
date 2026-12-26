# Guia Completo de Test-Driven Development (TDD)

Este guia aborda o ciclo, práticas, benefícios e exemplos avançados de Test-Driven Development (TDD) em múltiplas linguagens.

---

## 1. O que é TDD?

Test-Driven Development é uma prática de desenvolvimento ágil proposta por Kent Beck, onde os testes são escritos **antes** do código de produção. Segue o ciclo:

1. **Red**: escreva um teste que falhe.
2. **Green**: implemente o código mínimo para passar no teste.
3. **Refactor**: limpe e otimize o código mantendo todos os testes verdes.

---

## 2. Benefícios de TDD

* **Design Orientado a Testes**: força API simples e coesa.
* **Feedback Imediato**: detecta regressões rapidamente.
* **Menos regressões**: o que tem teste não quebra em silêncio.
* **Documentação Viva**: os testes servem como especificação.

---

## 3. Ciclo Red-Green-Refactor

| Etapa    | Objetivo                                             |
| -------- | ---------------------------------------------------- |
| Red      | Definir comportamento desejado via teste falho.      |
| Green    | Implementar o mínimo para satisfazer o teste.        |
| Refactor | Eliminar duplicação, melhorar legibilidade e design. |

*Dica*: a suíte que você roda a cada passo deve levar poucos segundos; a volta completa, poucos minutos.

---

## 4. Tipos de Testes em TDD

1. **Unit Tests**: isolam funções/métodos; rápida execução.
2. **Integration Tests**: testam interação entre módulos (bancos, APIs).
3. **Functional/Acceptance Tests**: validam requisitos de alto nível (BDD).

Não existe proporção oficial. A pirâmide de testes sugere muitos testes rápidos na base e poucos de ponta a ponta no topo.

---

## 5. Mocks, Stubs e Fakes

* **Stub**: retorna dados pré-definidos; não verifica interação.
* **Mock**: já nasce com a expectativa de quais chamadas deve receber e falha se elas não vierem.
* **Spy**: registra as chamadas para o teste conferir depois.
* **Fake**: implementação simplificada (ex: banco em memória).

Use com parcimônia para evitar testes frágeis.

---

## 6. Exemplos Práticos

### 6.1 JavaScript com Jest

```js
// funcoes.js
function sum(a, b) {
  return a + b;
}
module.exports = sum;

// funcoes.test.js
const sum = require('./funcoes');
test('soma 2 + 3 = 5', () => {
  expect(sum(2, 3)).toBe(5);
});
```

Ciclo:

```bash
npm test -- --watch
# Red: escreva funcoes.test.js antes; falha porque funcoes.js não existe
# Green: implementa sum e salva até ficar verde
# Refactor: ajustar formatação, extrair constantes
```

### 6.2 Python com pytest

```py
# calculadora.py
def multiply(a, b):
    return a * b

# test_calculadora.py
import pytest
from calculadora import multiply

def test_multiply():
    assert multiply(3, 4) == 12
```

Executar:

```bash
pytest --maxfail=1 --disable-warnings -q
```

### 6.3 Ruby com RSpec

```ruby
# lib/string_utils.rb
class StringUtils
  def self.reverse(str)
    str.reverse
  end
end

# spec/string_utils_spec.rb
require 'string_utils'

describe StringUtils do
  it 'reverte string' do
    expect(StringUtils.reverse('abc')).to eq 'cba'
  end
end
```

---

## 7. Práticas Avançadas

* **Property-Based Testing**: geradores de dados aleatórios (Hypothesis, QuickCheck).
* **Mutation Testing**: introduz mutações no código para medir efetividade dos testes.
* **Contract Testing**: validar APIs externas (PACT).
* **Acceptance TDD** (ATDD) com Cucumber/Gherkin.

---

## 8. Integração com CI/CD

* Rodar testes em pipeline (GitHub Actions, GitLab CI).
* Falhas bloqueiam merge.
* Indicadores de cobertura (Codecov, Coveralls).

Exemplo GitHub Actions:

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with: { 'node-version': '24' }
      - run: npm ci
      - run: npm test
```

---

## 9. Boas Práticas

1. **Teste primeiro o comportamento** (não a implementação).
2. **Mantenha testes pequenos** e de fácil leitura.
3. **Evite lógica complexa nos testes**.
4. **Documente intenções** via nomes claros de testes.
5. **Revisite e refatore testes** junto com código.

---

## 10. Desafios e Contra-Argumentos

* **Sobrecarga inicial**: requer disciplina; pode retardar no curto prazo.
* **Testes frágeis**: uso excessivo de mocks pode levar a mudanças frequentes nos testes.
* **Cobertura não é qualidade**: foco em casos relevantes, não em números.

---

## Conclusão

TDD é uma disciplina que melhora design, confiabilidade e manutenção do software. Com prática constante e revisão crítica, traz agilidade e qualidade ao desenvolvimento de produtos.

---

## O ciclo, passo a passo

Exercício: somar números de um texto (*string calculator*). Cada volta acrescenta **um** teste e só o código que ele pede.

| Volta | Teste novo (Red) | Código mínimo (Green) |
| --- | --- | --- |
| 1 | `""` → 0 | `0` |
| 2 | `"7"` → 7 | `texto.to_i` (e o caso 1 continua passando) |
| 3 | `"1,2"` → 3 | `split(",").sum(&:to_i)` |
| 4 | `"1\n2"` → 3 | `split(/[,\n]/)` |
| 5 | `"-1"` → erro | `raise ArgumentError` |

O resultado, executável:

```ruby run
def somar(texto)
  numeros = texto.split(/[,\n]/).map { |n| Integer(n, 10) }
  negativos = numeros.select(&:negative?)
  raise ArgumentError, "negativos: #{negativos.join(', ')}" if negativos.any?

  numeros.sum
end

{ "" => 0, "7" => 7, "1,2" => 3, "1\n2,3" => 6 }.each do |entrada, esperado|
  puts somar(entrada) == esperado ? "ok" : "FALHOU #{entrada.inspect}"
end
# => ok
# => ok
# => ok
# => ok

begin
  somar("1,-2,-3")
rescue ArgumentError => e
  puts e.message # => negativos: -2, -3
end
```

A troca de `to_i` por `Integer` veio na refatoração: `"abc".to_i` devolve 0 em silêncio; `Integer("abc")` avisa.

## Exemplo executável: teste de propriedade

Em vez de escolher exemplos, afirme algo que vale para **qualquer** entrada:

```python run
import random
random.seed(1)

def ordenar(xs):
    if len(xs) < 2:
        return xs
    p, resto = xs[0], xs[1:]
    return ordenar([x for x in resto if x < p]) + [p] + ordenar([x for x in resto if x > p])

for _ in range(1000):
    lista = [random.randint(0, 9) for _ in range(random.randint(0, 6))]
    if len(ordenar(lista)) != len(lista):
        print('a função perde elementos repetidos')
        break
# => a função perde elementos repetidos
```

O erro (`>` no lugar de `>=`) passaria com exemplos sem repetição. Ferramentas como o Hypothesis ainda reduzem a falha ao menor caso.

## Quando o TDD atrapalha

- **Exploração**: ainda não se sabe o que construir. Faça um protótipo, jogue fora e recomece com teste.
- **Aparência**: posição e cor se conferem olhando.
- **Código sem costura para teste**: antes, escreva testes de caracterização, que fixam o que o sistema **faz** hoje.

## Referências

- [Martin Fowler: Test Driven Development](https://martinfowler.com/bliki/TestDrivenDevelopment.html)
- [Martin Fowler: Mocks Aren't Stubs](https://martinfowler.com/articles/mocksArentStubs.html)
- [Kent Beck: Canon TDD](https://tidyfirst.substack.com/p/canon-tdd)
- [Hypothesis (testes de propriedade em Python)](https://hypothesis.readthedocs.io/)
- Veja também: [BDD](../behavior-driven-development/behavior-driven-development.md)
