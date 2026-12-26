# Guia Completo da LGPD (Lei Geral de Proteção de Dados)

Este guia apresenta, de forma detalhada e avançada, a **Lei Geral de Proteção de Dados (Lei nº 13.709/2018)**, que regula o tratamento de dados pessoais no Brasil, incluindo conceitos, princípios, direitos dos titulares, obrigações dos agentes, sanções e boas práticas de adequação.

---

## 1. Histórico e Contexto

* **Origem**: Inspirada no GDPR (Regulamento Europeu), sancionada em 14 de agosto de 2018, entrou em vigor em 18 de setembro de 2020.
* **Objetivo**: Proteger os direitos fundamentais de liberdade e de privacidade, bem como o livre desenvolvimento da personalidade da pessoa natural.
* **ANPD**: fiscaliza e aplica sanções. Surgiu como Autoridade Nacional (Lei nº 13.853/2019) e virou **Agência** Nacional de Proteção de Dados com a Lei nº 15.352/2026.
* **Sanções administrativas**: aplicáveis desde 1º de agosto de 2021.

---

## 2. Conceitos Fundamentais

* **Dado Pessoal**: informação relacionada a pessoa natural identificada ou identificável.
* **Dado Pessoal Sensível**: dado sobre origem racial ou étnica, convicção religiosa, opinião política, filiação a sindicato ou a organização religiosa, filosófica ou política, saúde, vida sexual, dado genético ou biométrico (art. 5º, II).
* **Titular**: pessoa natural a quem se referem os dados.
* **Tratamento**: toda operação realizada com dados pessoais (coleta, armazenamento, uso, compartilhamento, eliminação).
* **Controlador**: pessoa ou empresa que decide as finalidades e os meios do tratamento.
* **Operador**: pessoa ou empresa que efetua o tratamento em nome do controlador.
* **Encarregado (DPO)**: responsável por atuar como canal de comunicação entre controlador, titulares e ANPD.

---

## 3. Princípios da LGPD

1. **Finalidade**: tratamento com propósitos legítimos, específicos, explícitos.
2. **Adequação**: compatibilidade com finalidades informadas.
3. **Necessidade**: limitação ao mínimo necessário.
4. **Livre Acesso**: garantia de consulta facilitada.
5. **Qualidade dos Dados**: exatidão, clareza, relevância.
6. **Transparência**: informações claras sobre tratamento.
7. **Segurança**: uso de medidas técnicas e administrativas.
8. **Prevenção**: adoção de cautelas para prevenir danos.
9. **Não Discriminação**: não uso para fins discriminatórios.
10. **Responsabilização e Prestação de Contas**: demonstração de conformidade.

---

## 4. Bases Legais para Tratamento

1. Consentimento do titular.
2. Cumprimento de obrigação legal ou regulatória.
3. Execução de políticas públicas.
4. Realização de estudos por órgão de pesquisa.
5. Execução de contrato.
6. Exercício regular de direitos.
7. Proteção da vida ou incolumidade.
8. Tutela da saúde.
9. Interesse legítimo do controlador, observado balanceamento.
10. Proteção ao crédito.

---

## 5. Direitos dos Titulares

* **Confirmação**: existência de tratamento.
* **Acesso**: fornecimento de dados tratados.
* **Correção**: retificação de dados incompletos ou inexatos.
* **Anonimização, bloqueio ou eliminação**: quando desnecessários, excessivos ou tratados em desconformidade.
* **Portabilidade**: transferência a outro fornecedor.
* **Eliminação**: dos dados tratados com consentimento.
* **Informação**: sobre compartilhamento e transferência.
* **Revogação do Consentimento**: a qualquer momento.

---

## 6. Obrigações dos Agentes de Tratamento

1. **Mapeamento de Dados**: inventariar fluxos e bases de dados.
2. **Política de Privacidade**: clara, acessível, atualizada.
3. **Termos de Consentimento**: específicos, destacados.
4. **Contratos com Operadores**: cláusulas que garantam exigências da LGPD.
5. **Segurança da Informação**: implementação de medidas técnicas (criptografia, controle de acesso) e administrativas (políticas internas, treinamentos).
6. **Relatório de Impacto à Proteção de Dados Pessoais (RIPD, o DPIA do GDPR)**: avaliação de riscos em tratamentos de alto risco.
7. **Comunicação de Incidentes**: avisar a ANPD e os titulares quando houver risco ou dano relevante. O prazo da Resolução CD/ANPD nº 15/2024 é de 3 dias úteis.
8. **Encarregado (DPO)**: nomear e divulgar contatos.

---

## 7. Transferência Internacional de Dados

* **Requisitos**:

  1. País que assegure nível de proteção adequado.
  2. Garantias contratuais (claúsulas-padrão).
  3. Requisitos específicos autorizados pela ANPD.

---

## 8. Sanções e Penalidades

* **Advertência**: com indicação de prazo para adoção de medidas.
* **Multa**: até 2% do faturamento do grupo no Brasil no último exercício, limitada a R\$ 50 milhões por infração.
* **Publicização da Infração**: divulgação da penalidade.
* **Bloqueio e Eliminação**: de dados pessoais relacionados à infração.
* **Suspensão parcial do banco de dados**: por até 6 meses, prorrogável por igual período.
* **Suspensão da atividade de tratamento**: por até 6 meses, prorrogável por igual período.
* **Proibição** parcial ou total das atividades de tratamento.

---

## 9. Boas Práticas de Conformidade

1. **Governança de Dados**: políticas, comitês, responsáveis.
2. **Treinamento Contínuo**: colaboradores e parceiros.
3. **Auditorias e Monitoramento**: revisões periódicas de processos.
4. **Cultura de Privacidade**: inclusão de privacidade desde o design (Privacy by Design).
5. **Ferramentas de Gerenciamento**: soluções de CMP (Consent Management Platform) e Data Discovery.
6. **Planos de Resposta a Incidentes**: simulações e playbooks claros.
7. **Contratos e Acordos**: revisão de contratos com terceiros.
8. **Atualização Regulatória**: acompanhar orientações da ANPD.

---

## 10. Conclusão

A LGPD representa um marco no Brasil para a proteção de dados pessoais, exigindo das organizações a adoção de uma governança sólida, respeito aos direitos dos titulares e o compromisso com segurança e transparência. A conformidade contínua reduz riscos legais e fortalece a confiança dos clientes e parceiros.

---

## O que muda no código

| Exigência | Tradução técnica |
| --- | --- |
| Necessidade (art. 6º, III) | Não peça o campo que nenhuma funcionalidade usa |
| Direitos do titular (art. 18) | Exportar e excluir por `user_id` em **todas** as bases, filas e fornecedores |
| Término do tratamento (arts. 15 e 16) | Prazo de retenção por tabela e um job que apaga |
| Segurança (art. 46) | Criptografia, acesso mínimo, log de quem consultou |
| Prestação de contas (art. 6º, X) | Registro de finalidade, base legal e versão do texto aceito |

## Exemplo executável: mascarar dado pessoal em log

```ruby run
CPF   = /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/
EMAIL = /\b([\w.+-])[\w.+-]*@([\w-]+(?:\.[\w-]+)+)\b/

def mascarar(texto)
  texto.gsub(CPF, "[CPF]").gsub(EMAIL) { "#{$1}***@#{$2}" }
end

puts mascarar("cadastro de ana.lima@exemplo.com, CPF 123.456.789-09")
# => cadastro de a***@exemplo.com, CPF [CPF]
puts mascarar("pedido 98765 pago")
# => pedido 98765 pago
```

Máscara por expressão regular é a última rede. O melhor é não mandar o dado para o log.

## Exemplo executável: pseudonimizar não é anonimizar

```python run
import hashlib, hmac

def sem_chave(cpf):
    return hashlib.sha256(cpf.encode()).hexdigest()

# Quem tem a tabela testa os CPFs possíveis até bater
vazado = sem_chave('00000000191')
achado = next(c for c in (f'{n:011d}' for n in range(1000)) if sem_chave(c) == vazado)
print(achado)  # => 00000000191

def com_chave(cpf, chave):
    return hmac.new(chave, cpf.encode(), hashlib.sha256).hexdigest()

print(com_chave('00000000191', b'guardada-no-cofre') == vazado)  # => False
```

São no máximo 10¹¹ CPFs: dá para testar todos. O HMAC com chave separada protege contra isso, mas continua sendo **pseudonimização**, e a LGPD continua valendo, porque quem tem a chave refaz a ligação. Dado anonimizado é aquele que não pode ser ligado de volta com esforço razoável (art. 12).

## Armadilhas

- **Consentimento para tudo.** Ele pode ser revogado a qualquer momento. Para entregar um pedido, a base é a execução do contrato.
- **Dado sensível com legítimo interesse**: não é base válida para dado sensível; as bases dele estão no art. 11, não no art. 7º.
- **Excluir do banco e esquecer** backup, planilha, ferramenta de analytics e fornecedor.
- **Cópia da produção no ambiente de teste.**
- **Achar que empresa pequena está fora**: a Resolução CD/ANPD nº 2/2022 simplifica obrigações para agentes de pequeno porte, mas não os dispensa da lei.

> Material de estudo, não orientação jurídica. Para decidir um caso real, consulte o texto da lei e um profissional da área.

## Referências

- [Lei nº 13.709/2018 (texto compilado, Planalto)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)
- [Lei nº 15.352/2026 (ANPD como agência)](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/L15352.htm)
- [ANPD: publicações e guias](https://www.gov.br/anpd/pt-br)
- Veja também: [Cybersecurity](../cyber-security/cyber-security.md), [IAM](../auth/identity-access-management/iam.md)
