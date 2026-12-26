# Cloud Functions (Cloud Run functions)

Funções executadas por **eventos** ou por HTTP, sem servidor. A segunda geração roda sobre o Cloud Run, e o Google renomeou o produto para **Cloud Run functions**; o nome antigo ainda aparece em toda parte.

## Função, Cloud Run ou GKE?

| | Função | Cloud Run (serviço) | GKE |
| --- | --- | --- | --- |
| Entrega | código | contêiner | manifestos |
| Bom para | reagir a um evento | API ou site inteiro | muitos serviços, controle fino |
| Escala a zero | sim | sim | não por padrão |

## Exemplo: arquivo novo no bucket

```python
import functions_framework
from google.cloud import pubsub_v1, storage

bucket_client = storage.Client()                 # fora da função: reaproveitado
publisher = pubsub_v1.PublisherClient()
TOPIC = publisher.topic_path("loja-dev", "vendas")

@functions_framework.cloud_event
def importar(event):
    nome = event.data["name"]
    if not nome.endswith(".csv"):
        return
    blob = bucket_client.bucket(event.data["bucket"]).blob(nome)
    futuros = [publisher.publish(TOPIC, linha.encode()) for linha in blob.download_as_text().splitlines()[1:]]
    for f in futuros:
        f.result()                               # espera: ao sair, a CPU pode ser cortada
```

```bash
gcloud functions deploy importar \
  --gen2 --runtime python313 --region southamerica-east1 --source . \
  --entry-point importar --memory 512Mi --max-instances 10 \
  --trigger-bucket meus-uploads
```

## Rodar no computador

```bash
pip install functions-framework
functions-framework --target importar --signature-type cloudevent --debug
```

## Teste sem nuvem

Separe a regra do evento. O que sobra é uma função comum:

```python run
def linhas_validas(csv: str) -> list[str]:
    corpo = csv.splitlines()[1:]                 # sem o cabeçalho
    return [linha for linha in corpo if linha.count(",") == 1]

print(linhas_validas("sku,preco\nA1,10\nquebrada\nB2,20"))  # => ['A1,10', 'B2,20']
```

## Armadilhas

- **Entrega repetida:** eventos chegam pelo menos uma vez. Use o `id` do evento para ignorar repetições.
- **Laço:** função que grava no bucket que a dispara.
- **`--allow-unauthenticated`** deixa a função HTTP aberta ao mundo.
- Trabalho em segundo plano depois da resposta pode ser interrompido.
- Defina `--max-instances`: protege o banco e a conta.

## Referências

- [Cloud Run functions](https://cloud.google.com/functions/docs/concepts/overview)
- [Functions Framework para Python](https://github.com/GoogleCloudPlatform/functions-framework-python)
