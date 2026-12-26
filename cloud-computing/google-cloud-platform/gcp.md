# Google Cloud Platform (GCP)

A nuvem do Google. Forte em dados (BigQuery), contêineres (o Kubernetes nasceu lá) e rede global.

## Organização

```text
Organização ─► Pastas ─► Projeto ─► recursos
```

O **projeto** é a unidade de tudo: cobrança, permissões, cotas. Use um por ambiente. As permissões descem pela árvore.

## Equivalências

| Preciso de | GCP | AWS |
| --- | --- | --- |
| Máquina virtual | [Compute Engine](compute-engine/compute-engine.md) | [EC2](../amazon-web-service/ec2-elastic-compute-cloud/ec2.md) |
| Contêiner sem servidor | Cloud Run | Fargate, App Runner |
| Função | [Cloud Run functions](cloud-functions/cloud-functions.md) | [Lambda](../amazon-web-service/lambda/lambda.md) |
| Kubernetes | [GKE](kubernets/kubernets.md) | EKS |
| Objetos | [Cloud Storage](cloud-storage/cloud-storage.md) | [S3](../amazon-web-service/s3-simple-storage-service/s3.md) |
| Banco relacional | Cloud SQL, AlloyDB, Spanner | RDS, Aurora |
| NoSQL | Firestore, Bigtable | DynamoDB |
| Análise | [BigQuery](big-query/big-query.md) | Redshift, Athena |
| Mensagens | [Pub/Sub](pub-sub-publish-subscribe/pub-sub.md) | SNS + SQS |
| Logs e métricas | Cloud Observability | [CloudWatch](../amazon-web-service/cloudwatch/cloudwatch.md) |
| Apps móveis e web | [Firebase](firebase/firebase.md) | Amplify |

## Um fluxo completo

```text
app ─► Cloud Storage ─► evento ─► função ─► Pub/Sub ─► worker (Cloud Run) ─► BigQuery ─► painel
        (arquivo CSV)            (valida)              (transforma)          (consulta)
```

## Primeiros passos

```bash
gcloud auth login
gcloud projects create loja-dev-2026
gcloud config set project loja-dev-2026
gcloud services enable run.googleapis.com
gcloud run deploy api --source . --region southamerica-east1
```

O último comando constrói a imagem e publica com HTTPS. `southamerica-east1` é São Paulo.

## Identidade

- **Service account:** identidade de um programa. Prefira **anexá-la** ao recurso a baixar uma chave JSON.
- De fora do GCP (GitHub Actions, AWS), use **Workload Identity Federation**, sem chave nenhuma.
- Evite os papéis `Owner` e `Editor`; use os específicos.

## Armadilhas

- **Orçamento avisa, não bloqueia.** Crie alertas no primeiro dia.
- Cada API precisa ser **ativada** no projeto.
- Recurso regional, zonal ou global: uma VM vive em **uma** zona.

## Referências

- [Documentação do Google Cloud](https://cloud.google.com/docs)
- [Comparação de serviços AWS e Azure com GCP](https://cloud.google.com/docs/get-started/aws-azure-gcp-service-comparison)
