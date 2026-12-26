# Compute Engine

Máquinas virtuais do Google Cloud, equivalentes ao [EC2](../../amazon-web-service/ec2-elastic-compute-cloud/ec2.md). Controle total do sistema, e a manutenção por sua conta.

## Famílias

| Família | Para |
| --- | --- |
| E2 | baixo custo, uso geral |
| N4, C4, C4A (ARM) | uso geral e desempenho constante |
| M | muita memória |
| A, G | GPU |

Diferença em relação à AWS: há **tipos personalizados**, como 6 vCPUs com 20 GB, sem precisar subir de tamanho por causa de um dos dois.

## Preço

- **Sustained use:** desconto automático por uso contínuo no mês, em algumas famílias.
- **Committed use:** contrato de 1 ou 3 anos.
- **Spot:** até ~90% menos; pode ser desligada a qualquer momento, com aviso de 30 segundos.

## Exemplo

```bash
gcloud compute instances create web-1 \
  --zone=southamerica-east1-a \
  --machine-type=e2-medium \
  --image-family=debian-12 --image-project=debian-cloud \
  --no-address --shielded-secure-boot \
  --service-account=web@loja-dev.iam.gserviceaccount.com --scopes=cloud-platform \
  --metadata-from-file=startup-script=setup.sh

gcloud compute ssh web-1 --zone=southamerica-east1-a --tunnel-through-iap
```

`--no-address` deixa a máquina sem IP público; o acesso entra pelo **IAP**, que confere sua identidade. Para a máquina sair à internet, use o Cloud NAT.

## Várias máquinas

Um **Managed Instance Group** cria máquinas de um *template*, recria as que falham, escala e atualiza aos poucos. Use a versão **regional**, que as espalha por três zonas.

```python run
def replicas(atual, uso, alvo, minimo=2, maximo=10):
    """A conta do autoscaler: mantém o uso médio perto do alvo."""
    precisa = -(-atual * uso // alvo)          # divisão arredondada para cima
    return max(minimo, min(maximo, int(precisa)))

print(replicas(atual=4, uso=90, alvo=60))  # => 6
print(replicas(atual=4, uso=10, alvo=60))  # => 2
```

É a mesma fórmula do HPA no [Kubernetes](../kubernets/kubernets.md).

## Quando usar

Software legado, licença por máquina, GPU, controle do kernel. **Para uma API em contêiner**, o Cloud Run dá menos trabalho.

## Armadilhas

- VM parada ainda paga disco e IP reservado.
- A *service account* padrão pode ter permissão demais. Crie uma por aplicação.
- Regra de firewall `0.0.0.0/0` na porta 22.
- Uma VM em uma zona só não tem alta disponibilidade.

## Referências

- [Compute Engine: documentação](https://cloud.google.com/compute/docs/overview)
- [Famílias de máquinas](https://cloud.google.com/compute/docs/machine-resource)
