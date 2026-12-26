# Cloud Storage

Armazenamento de objetos do Google, equivalente ao [S3](../../amazon-web-service/s3-simple-storage-service/s3.md). Buckets têm nome único no mundo; cada objeto vai até 5 TiB.

## Classes

Todas respondem em milissegundos. O que muda é o preço e a permanência mínima.

| Classe | Acesso esperado | Mínimo |
| --- | --- | --- |
| Standard | frequente | nenhum |
| Nearline | cerca de 1 vez por mês | 30 dias |
| Coldline | 1 vez por trimestre | 90 dias |
| Archive | menos de 1 vez por ano | 365 dias |

O **Autoclass** move os objetos sozinho conforme o uso.

**Local:** *region* (uma), *dual-region* (duas) ou *multi-region* (continente). Mantenha o bucket perto de quem processa.

## Exemplo

```bash
gcloud storage buckets create gs://loja-relatorios \
  --location=southamerica-east1 \
  --uniform-bucket-level-access --public-access-prevention

gcloud storage cp relatorio.csv gs://loja-relatorios/2026/12/
gcloud storage rsync ./site gs://loja-site --recursive
```

## Escrita sem atropelo

Duas pessoas salvam o mesmo arquivo; a última apaga a primeira. O `if_generation_match` grava só se ninguém mexeu desde a sua leitura.

```python
from google.cloud import storage

blob = storage.Client().bucket("loja-relatorios").get_blob("config.json")
novo = editar(blob.download_as_text())
blob.upload_from_string(novo, if_generation_match=blob.generation)   # 412 se mudou
```

A mesma ideia, visível em memória:

```python run
class Bucket:
    def __init__(self): self.dados, self.geracao = "v0", 1

    def gravar(self, texto, se_geracao):
        if se_geracao != self.geracao:
            return 412                       # Precondition Failed
        self.dados, self.geracao = texto, self.geracao + 1
        return 200

b = Bucket()
ana = bia = b.geracao                        # as duas leram a mesma versão
print(b.gravar("da Ana", se_geracao=ana))    # => 200
print(b.gravar("da Bia", se_geracao=bia))    # => 412
print(b.dados)                               # => da Ana
```

Com `if_generation_match=0`, só grava se o objeto **não existir**: serve de trava simples.

## Segurança

- **Uniform bucket-level access:** permissão só por IAM, sem ACL por arquivo.
- **URL assinada** para acesso temporário, inclusive upload direto do navegador.
- **Soft delete** guarda o que foi apagado por 7 dias, por padrão.

## Armadilhas

- Apagar antes do prazo mínimo cobra o restante.
- Um `rsync --delete-unmatched-destination-objects` com a origem errada apaga o destino. Teste com `--dry-run`.
- Arquivos muito pequenos aos milhões: o custo por operação passa o de armazenamento.

## Referências

- [Cloud Storage: documentação](https://cloud.google.com/storage/docs/introduction)
- [Pré-condições de requisição](https://cloud.google.com/storage/docs/request-preconditions)
