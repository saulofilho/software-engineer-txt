# Prototype

Cria objetos **copiando** um exemplar pronto, sem depender da classe dele.

**Você já usa:** `dup` e `clone` (Ruby), `copy.deepcopy` (Python), `structuredClone` (JavaScript), "duplicar documento".

## Cópia rasa ou profunda

É a parte que importa do padrão. A rasa copia o objeto, mas **compartilha** o que há dentro.

```ruby run
Doc = Struct.new(:titulo, :tags)

modelo = Doc.new("Contrato", ["jurídico"])
rasa = modelo.dup
rasa.tags << "2026"
p modelo.tags # => ["jurídico", "2026"]
```

O modelo mudou sem querer. A correção é dizer como copiar o interior:

```ruby run
Doc = Struct.new(:titulo, :tags) do
  def initialize_copy(outro) # chamado por dup e clone
    super
    self.tags = outro.tags.dup
  end
end

modelo = Doc.new("Contrato", ["jurídico"])
copia = modelo.dup
copia.titulo = "Contrato da Ana"
copia.tags << "2026"
p modelo.tags # => ["jurídico"]
p copia.tags  # => ["jurídico", "2026"]
```

| Ruby | `dup` | `clone` |
| --- | --- | --- |
| Mantém `freeze` | não | sim |
| Mantém métodos singleton | não | sim |

## Python

```python run
import copy

base = {"cor": "azul", "tamanhos": ["P", "M"]}
rasa, funda = copy.copy(base), copy.deepcopy(base)
base["tamanhos"].append("G")
print(rasa["tamanhos"])   # => ['P', 'M', 'G']
print(funda["tamanhos"])  # => ['P', 'M']
```

## Quando usar

- Criar do zero é caro (lê arquivo, consulta banco) e as variações são pequenas.
- O usuário monta modelos e os duplica.

## Armadilhas

- **Identidade:** a cópia não deve levar `id`, datas nem anexos. No Rails, `record.dup` já tira o `id`, mas não copia associações.
- Conexões, arquivos abertos e travas não se copiam.
- Se o objeto é **imutável**, compartilhe em vez de copiar.

O "prototype" do JavaScript é outra ideia: herança por delegação entre objetos.

## Referências

- [Refactoring Guru: Prototype](https://refactoring.guru/design-patterns/prototype)
- [Python: copy](https://docs.python.org/3/library/copy.html)
- [MDN: structuredClone](https://developer.mozilla.org/docs/Web/API/Window/structuredClone)
