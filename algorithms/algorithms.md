# Algoritmos Populares para Entrevistas de System Design

Este guia apresenta 12 algoritmos e estruturas de dados amplamente cobrados em entrevistas de System Design, com descrição, funcionamento, complexidade e casos de uso.

---

## 1. Bloom Filter

**O que é:** Estrutura probabilística para testar se um elemento pertence a um conjunto, permitindo falsos positivos mas nunca falsos negativos.

**Como funciona:**

1. Um array de bits `m` inicializado a 0.
2. `k` funções de hash independentes.
3. Ao inserir um item, calcula-se cada hash e seta-se o bit correspondente.
4. Ao consultar, verifica-se se todos os `k` bits estão 1; se algum for 0, o item não está no conjunto.

**Complexidade:**

* Inserção/consulta: O(k) hashes.
* Espaço: O(m).

**Casos de uso:**

* Cache pré-verificação antes de operações de disco ou rede (por ex., verificar URLs).
* Filtros de spam, sistemas de recomendação.

---

## 2. Geohash

**O que é:** Codificação de coordenadas geográficas em strings base-32, facilitando indexação e consulta espacial.

**Como funciona:**

1. Intercala bits de latitude e longitude.
2. Divide recursivamente o espaço em retângulos.
3. Cada caractere da string reduz a área de busca.

**Complexidade:**

* Cálculo: O(precision) operações bitwise.
* Pesquisa de vizinhança: consultas prefix-based em trie ou B-tree.

**Casos de uso:**

* Bancos de dados geoespaciais para consultas de proximidade.
* Armazenamento em key-value stores para geocoding.

---

## 3. HyperLogLog

**O que é:** Algoritmo para estimar cardinalidade (número de elementos distintos) de grandes volumes de dados com alta precisão e baixo uso de memória.

**Como funciona:**

1. Hash uniforme de cada elemento.
2. Divide o hash em `p` bits de prefixo (escolhe registrador) e restante para contagem de zeros à esquerda.
3. Mantém máximo de zeros em cada registrador e aplica média harmônica.

**Complexidade:**

* Inserção: O(1).
* Espaço: O(2^p) registradores (\~kilobytes).

**Casos de uso:**

* Contagem de visitantes únicos, consultas de big data em tempo real.

---

## 4. Consistent Hashing

**O que é:** Técnica de balanceamento que minimiza realocações de chaves quando nodos são adicionados/remoção.

**Como funciona:**

1. Usa um círculo hash (0..2^32−1).
2. Mapeia nós e chaves no círculo via hash.
3. Cada chave é atribuída ao próximo nó no sentido horário.

**Complexidade:**

* Inserção/remoção de nó: O(log N) com árvore balanceada.
* Lookup de chave: O(log N) ou O(1) com hash ring e tabela.

**Casos de uso:**

* Sharding de caches distribuídos (Memcached), sistemas de armazenamento.

---

## 5. Merkle Tree

**O que é:** Árvore binária de hashes que permite verificação eficiente de integridade de grandes conjuntos de dados.

**Como funciona:**

1. Folhas contêm hashes de blocos de dados.
2. Cada nó pai armazena hash concatenado de filhos.
3. Raiz (root hash) representa todo o dataset.

**Complexidade:**

* Construção: O(n).
* Verificação de prova (Merkle proof): O(log n).

**Casos de uso:**

* Blockchain (Bitcoin, Ethereum) para validação de transações.
* Sistemas de replicação de dados.

---

## 6. Raft Algorithm

**O que é:** Algoritmo de consenso para replicar logs de forma segura em clusters distribuídos.

**Como funciona:**

1. Eleição de líder via timeout randômico.
2. Líder recebe comandos e replica logs para seguidores.
3. Comando é aplicado quando commit index atinge maioria.

**Complexidade:**

* Caso normal: 1 ida e volta do líder até a maioria dos seguidores.
* Para tolerar `f` falhas são necessários `2f + 1` nós.

**Casos de uso:**

* Sistemas de armazenamento distribuído (etcd, Consul).
* Bancos de dados replicados.

---

## 7. Lossy Counting

**O que é:** Algoritmo para identificar itens frequentes em streams de dados usando memória limitada.

**Como funciona:**

1. Define parâmetro ε (erro tolerado).
2. Stream dividido em buckets de largura ⌈1/ε⌉.
3. Mantém contador estimado e erro para cada item.
4. A cada bucket, elimina itens cujo contador + erro ≤ bucket atual.

**Complexidade:**

* Espaço: O((1/ε)·log(εN)), onde N é o tamanho do stream.
* Atualização por item: O(1)

**Casos de uso:**

* Monitoramento de heavy hitters em logs, análise de tráfego.

---

## 8. QuadTree

**O que é:** Estrutura de dados de particionamento espacial que divide recursivamente o espaço em quatro quadrantes.

**Como funciona:**

1. Cada nó representa uma região retangular.
2. Se passa do limite de pontos, subdivide em 4 filhos.
3. Busca e inserção descem até o quadrante apropriado.

**Complexidade:**

* Inserção/consulta: O(log n) em distribuição uniforme.
* Espaço: O(n).

**Casos de uso:**

* Indexação geoespacial, colisão em jogos, visibilidade em renderização.

---

## 9. Operational Transformation

**O que é:** Técnica para manter consistência em edição colaborativa em tempo real (Google Docs).

**Como funciona:**

1. Cada operação recebe timestamp/ID de cliente.
2. Operações concorrentes são transformadas umas pelas outras antes de aplicação.
3. Garantia de convergência: resultado idêntico em todos os clientes.

**Complexidade:**

* Aplicação por operação: O(k) onde k é número de operações concorrentes ativas.

**Casos de uso:**

* Editores colaborativos. Os **CRDTs** são a alternativa: estruturas que convergem sozinhas, sem transformar operações nem exigir servidor central.

---

## 10. Leaky Bucket

**O que é:** Algoritmo de rate limiting que controla fluxo de requisições com buffer e vazão constante.

**Como funciona:**

1. Requisições entram em um buffer (tanque).
2. As requisições "vazam" (são atendidas) a uma taxa fixa.
3. Se buffer cheio, novas requisições são rejeitadas ou bloqueadas.

**Complexidade:**

* Inserção: O(1).
* Espaço: O(capacidade do bucket).

**Casos de uso:**

* Proteção de APIs, controle de tráfego de rede.

---

## 11. Rsync Algorithm

**O que é:** Algoritmo para sincronização eficiente de arquivos, transferindo apenas diferenças.

**Como funciona:**

1. Divide arquivo em blocos e calcula checksums (rolling hash + hash forte).
2. O outro lado desliza uma janela byte a byte e procura blocos conhecidos, mesmo deslocados.
3. Transfere apenas blocos diferentes e aplica patch.

**Complexidade:**

* Tempo: O(n + D) onde D é tamanho delta.
* Espaço: O(n) checksums.

**Casos de uso:**

* Ferramentas de backup e sincronização (rsync, Dropbox internals).

---

## 12. Ray Casting

**O que é:** Algoritmo para detectar se um ponto está dentro de um polígono, usado em gráficos e geoprocessamento.

**Como funciona:**

1. Traça um raio horizontal desde o ponto.
2. Conta quantas vezes o raio intersecta arestas do polígono.
3. Se o número de interseções for ímpar, o ponto está dentro; se par, fora.

**Complexidade:**

* Tempo: O(n) onde n é número de vértices do polígono.

**Casos de uso:**

* Sistemas GIS, colisões em jogos, testes de inclusão espacial.

---

## Conclusão

Estes algoritmos e estruturas são fundamentais para projetar sistemas escaláveis, eficientes e resilientes. Estude implementações, variações e trade-offs de cada um para entrevistas de System Design e produção em larga escala.

---

## Implementações para estudar

### Bloom filter

```python run
import hashlib

class Bloom:
    def __init__(self, m=1000, k=5):
        self.m, self.k, self.bits = m, k, 0

    def _posicoes(self, item):
        for i in range(self.k):
            yield int(hashlib.sha256(f'{i}:{item}'.encode()).hexdigest(), 16) % self.m

    def add(self, item):
        for p in self._posicoes(item):
            self.bits |= 1 << p

    def talvez(self, item):
        return all(self.bits >> p & 1 for p in self._posicoes(item))

b = Bloom()
for i in range(100):
    b.add(f'user{i}')
print(all(b.talvez(f'user{i}') for i in range(100)))        # => True
falsos = sum(b.talvez(f'outro{i}') for i in range(10_000))
print(falsos / 10_000 < 0.03)                               # => True
```

"Não" é certeza; "sim" é talvez. São 1000 bits para 100 itens, com cerca de 1% de falsos positivos.

### Merkle tree: achar a diferença sem comparar tudo

```python run
import hashlib
h = lambda t: hashlib.sha256(t.encode()).hexdigest()

def arvore(blocos):
    niveis = [[h(b) for b in blocos]]
    while len(niveis[-1]) > 1:
        n = niveis[-1]
        niveis.append([h(n[i] + n[i + 1]) for i in range(0, len(n), 2)])
    return niveis

def diferentes(a, b):
    comparacoes, suspeitos = 0, [0]
    for nivel in range(len(a) - 1, -1, -1):
        comparacoes += len(suspeitos)
        errados = [i for i in suspeitos if a[nivel][i] != b[nivel][i]]
        if nivel == 0:
            return errados, comparacoes
        suspeitos = [f for i in errados for f in (2 * i, 2 * i + 1)]

original = [f'bloco {i}' for i in range(1024)]
copia = list(original)
copia[700] = 'corrompido'
print(diferentes(arvore(original), arvore(copia)))  # => ([700], 21)
```

Vinte e uma comparações em vez de 1024.

### Ray casting: o ponto está no polígono?

```python run
def dentro(x, y, poligono):
    resultado = False
    for (x1, y1), (x2, y2) in zip(poligono, poligono[1:] + poligono[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            resultado = not resultado
    return resultado

formato_L = [(0, 0), (4, 0), (4, 2), (2, 2), (2, 4), (0, 4)]
print(dentro(1, 3, formato_L), dentro(3, 3, formato_L))  # => True False
```

### Geohash

```python run
BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz'

def geohash(lat, lon, tamanho):
    faixas = {'lon': [-180.0, 180.0], 'lat': [-90.0, 90.0]}
    valor, codigo, eixo = {'lat': lat, 'lon': lon}, '', 'lon'
    while len(codigo) < tamanho:
        n = 0
        for _ in range(5):
            f = faixas[eixo]
            meio = sum(f) / 2
            bit = valor[eixo] >= meio
            f[0 if bit else 1] = meio
            n = n * 2 + bit
            eixo = 'lat' if eixo == 'lon' else 'lon'
        codigo += BASE32[n]
    return codigo

print(geohash(57.64911, 10.40744, 11))  # => u4pruydqqvj
```

Prefixo igual significa perto, mas perto **não** garante prefixo igual: dois vizinhos podem ficar em lados opostos de uma divisa. Por isso a busca consulta também as oito células em volta.

Os outros estão em: [sharding (hashing consistente)](../database/sharding.md) e [system design (token bucket)](../system-design/system-design.md).

## Qual resolve o quê

| Pergunta | Estrutura |
| --- | --- |
| Este item já apareceu? (aceito um "talvez") | Bloom filter |
| Quantos distintos? | HyperLogLog |
| Quais os mais frequentes? | Lossy Counting, Count-Min Sketch |
| Em que servidor fica esta chave? | Hashing consistente |
| Onde duas cópias diferem? | Merkle tree |
| O que está perto de mim? | Geohash, QuadTree |
| Como várias máquinas concordam? | Raft |

## Referências

- [Raft: artigo e visualização](https://raft.github.io/)
- [HyperLogLog (Flajolet e outros, 2007)](https://algo.inria.fr/flajolet/Publications/FlFuGaMe07.pdf)
- [The rsync algorithm](https://rsync.samba.org/tech_report/)
- [CRDTs](https://crdt.tech/)
- Veja também: [Big O](big-o-notation/big-o.md), [Heaps](heaps.md)
