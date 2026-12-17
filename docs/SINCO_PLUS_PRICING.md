# SinCo Plus: política inicial de preços

## Preços de lançamento

Durante os primeiros 40 dias corridos a partir do lançamento comercial oficial do SinCo Plus, serão praticados os seguintes valores:

| Modalidade | Preço de lançamento |
| --- | ---: |
| Trimestral | R$ 25,99 |
| Semestral | R$ 50,99 |
| Anual | R$ 101,99 |

## Preços após o período promocional

Encerrados os primeiros 40 dias de lançamento, cada modalidade terá acréscimo fixo de R$ 5,00 em relação ao respectivo preço de lançamento:

| Modalidade | Preço regular |
| --- | ---: |
| Trimestral | R$ 30,99 |
| Semestral | R$ 55,99 |
| Anual | R$ 106,99 |

## Regras de comunicação e implementação

- O marco inicial dos 40 dias deve ser a data efetiva do lançamento comercial oficial, registrada pela administração na variável `SINCO_PLUS_LAUNCH_DATE` (formato `AAAA-MM-DD`).
- A interface consulta a data pela configuração pública da API e alterna automaticamente entre preços promocionais e regulares. Enquanto a data não estiver configurada, os preços de lançamento são exibidos como planejados, não como oferta ativa.
- A oferta de lançamento termina ao final do 40º dia; a partir do dia seguinte, aplicam-se os preços regulares.
- Os preços representam o valor total cobrado por cada período de assinatura, não valores mensais.
- A interface deve exibir claramente o preço, a duração da assinatura e a condição de lançamento, sem sugerir cobrança mensal.
- Antes da cobrança, devem ser apresentados renovação, cancelamento, condições de pagamento e eventuais regras de reembolso de forma clara.
- Não presumir renovação automática: isso só poderá ser ativado após definição explícita da política comercial e consentimento adequado.
- Esta política registra os valores aprovados para o produto. A ativação de cobrança depende da integração e dos testes do provedor de pagamentos, além da revisão dos termos comerciais e jurídicos.

## Estado

Valores comerciais definidos. Data de início da campanha, provedor de pagamento, política de renovação e implementação da cobrança ainda precisam ser configurados antes da venda.
