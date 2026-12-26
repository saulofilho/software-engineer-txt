# Terraform

**Terraform** é uma ferramenta de **infraestrutura como código (IaC)** da HashiCorp. Você descreve em arquivos HCL o que deve existir (servidores, redes, bancos), e ela calcula e aplica as mudanças para chegar lá.

O modelo é **declarativo**: você escreve o resultado, não os passos.

## Quando usar

- Infraestrutura que precisa ser repetida (dev, homologação, produção) ou revisada em PR.
- Mais de um provedor: AWS, Google Cloud, Azure, Cloudflare, GitHub, Datadog.

**Quando não usar:** para configurar o que roda dentro da máquina (Ansible, imagem de container) ou para publicar a aplicação a cada commit (pipeline de deploy).

## Conceitos

| Conceito | O que é |
| --- | --- |
| **Provider** | Plugin que fala com a API de um serviço |
| **Resource** | Algo que o Terraform cria e gerencia |
| **Data source** | Algo que já existe e que ele só lê |
| **Variable / output** | Entrada e saída de um módulo |
| **State** | Arquivo que liga cada recurso do código ao objeto real |
| **Module** | Pasta reutilizável de recursos |

## Primeiro exemplo: um bucket S3 privado

```hcl
# main.tf
terraform {
  required_version = ">= 1.10"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = var.regiao
  default_tags {
    tags = { projeto = "estudos", gerenciado = "terraform" }
  }
}

variable "regiao" {
  type    = string
  default = "sa-east-1"
}

variable "ambiente" {
  type = string
  validation {
    condition     = contains(["dev", "prod"], var.ambiente)
    error_message = "Use dev ou prod."
  }
}

resource "aws_s3_bucket" "arquivos" {
  bucket_prefix = "estudos-${var.ambiente}-"
}

resource "aws_s3_bucket_versioning" "arquivos" {
  bucket = aws_s3_bucket.arquivos.id
  versioning_configuration {
    status = "Enabled"
  }
}

output "bucket" {
  value = aws_s3_bucket.arquivos.bucket
}
```

## Uma EC2 sem AMI fixa no código

O ID de uma AMI muda por região e envelhece. Busque o atual com um *data source*:

```hcl
data "aws_ami" "al2023" {
  most_recent = true
  owners      = ["amazon"]
  filter {
    name   = "name"
    values = ["al2023-ami-2023.*-x86_64"]
  }
}

resource "aws_instance" "exemplo" {
  ami           = data.aws_ami.al2023.id
  instance_type = "t3.micro"

  metadata_options {
    http_tokens = "required" # exige IMDSv2
  }

  tags = { Name = "exemplo" }
}
```

Com `most_recent`, uma AMI nova faz o próximo plano querer **recriar** a máquina. Em produção, fixe a versão ou use `lifecycle { ignore_changes = [ami] }`.

## O ciclo de trabalho

```bash
terraform init                                # baixa providers, prepara o state
terraform fmt -recursive                      # formata
terraform validate                            # confere a sintaxe
terraform plan -var ambiente=dev -out=tf.plan # mostra o que vai mudar
terraform apply tf.plan                       # aplica exatamente aquele plano
terraform destroy -var ambiente=dev           # apaga tudo o que este state gerencia
```

### Como ler o plano

| Símbolo | Significado |
| --- | --- |
| `+` | Criar |
| `~` | Alterar no lugar |
| `-` | Destruir |
| `-/+` | **Destruir e recriar**: num banco de dados, perda de dados |

Procure por `forces replacement` antes de aprovar.

## Exemplo executável: a ideia do plano

O núcleo do Terraform é comparar o desejado com o existente:

```python run
def plano(desejado, atual, recria=('engine',)):
    for nome in sorted(desejado.keys() | atual.keys()):
        novo, velho = desejado.get(nome), atual.get(nome)
        if velho is None:
            print('+', nome)
        elif novo is None:
            print('-', nome)
        elif novo != velho:
            mudou = [k for k in novo if novo[k] != velho.get(k)]
            print('-/+' if any(k in recria for k in mudou) else '~', nome, mudou)

atual    = {'db': {'engine': 'mysql', 'size': 20}, 'web': {'size': 1}, 'velho': {}}
desejado = {'db': {'engine': 'postgres', 'size': 20}, 'web': {'size': 2}, 'fila': {}}
plano(desejado, atual)
# => -/+ db ['engine']
# => + fila
# => - velho
# => ~ web ['size']
```

Aplicar de novo sem mudar o código não faz nada. Essa propriedade é a **idempotência**.

## State remoto

O state local não serve para equipe: duas pessoas aplicam ao mesmo tempo e um apaga o trabalho do outro.

```hcl
terraform {
  backend "s3" {
    bucket       = "minha-empresa-tfstate"
    key          = "loja/prod/terraform.tfstate"
    region       = "sa-east-1"
    encrypt      = true
    use_lockfile = true # trava no próprio S3, sem DynamoDB
  }
}
```

## Módulos e repetição

```hcl
module "bucket" {
  source   = "./modules/bucket"
  for_each = toset(["fotos", "notas"])
  nome     = each.key
}
```

Prefira `for_each` a `count` para listas: com `count`, remover o primeiro item renumera os outros, e o Terraform quer recriar todos.

## Mudar sem destruir

```hcl
# Renomeou o recurso no código? Avise, ou ele destrói e recria
moved {
  from = aws_s3_bucket.arquivos
  to   = aws_s3_bucket.uploads
}

# Trazer para o Terraform algo criado na mão
import {
  to = aws_s3_bucket.legado
  id = "bucket-criado-no-console"
}

# Impedir a destruição por engano
resource "aws_db_instance" "principal" {
  # ...
  deletion_protection = true
  lifecycle {
    prevent_destroy = true
  }
}
```

## Armadilhas

- **Segredos no state**: senhas ficam lá em texto. Restrinja o acesso ao bucket e nunca faça commit de `*.tfstate`.
- **Faça commit de `.terraform.lock.hcl`**: ele fixa as versões dos providers.
- **Mexer pelo console**: cria *drift*. O próximo `apply` desfaz a mudança manual.
- **Um state para a empresa inteira**: plano lento e qualquer erro atinge tudo. Separe por sistema e ambiente.
- **`-target` como rotina**: é ferramenta de emergência; deixa o state pela metade.

## Terraform e OpenTofu

Em 2023 a HashiCorp trocou a licença do Terraform de MPL 2.0 para BUSL. O **OpenTofu**, da Linux Foundation, é a continuação sob licença aberta. A sintaxe básica é a mesma, mas os dois vêm se afastando em recursos novos.

## Referências

- [Terraform: documentação](https://developer.hashicorp.com/terraform/docs)
- [Terraform: guia de estilo](https://developer.hashicorp.com/terraform/language/style)
- [Provider AWS](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- [Backend S3](https://developer.hashicorp.com/terraform/language/backend/s3)
- [OpenTofu](https://opentofu.org/docs/)
- Veja também: [AWS](../../cloud-computing/amazon-web-service/aws.md), [WAF](../web-application-firewall/web-application-firewall.md)
