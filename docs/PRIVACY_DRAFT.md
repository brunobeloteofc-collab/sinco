# Política de Privacidade do SinCo (minuta para revisão)

**Status:** minuta técnica. Deve ser completada com a identificação do controlador, fornecedores reais, prazos de retenção e canais de direitos antes da publicação.

## 1. Dados tratados
A plataforma poderá tratar dados de cadastro, preferências, atividades de estudo, registros do diário, interações com assistentes, dados técnicos de sessão e registros de segurança, conforme os recursos efetivamente utilizados.

## 2. Finalidades
Os dados poderão ser utilizados para autenticação, funcionamento da conta, sincronização de preferências, organização dos estudos, personalização opcional, segurança, prevenção de abuso e cumprimento de obrigações legais.

## 3. Inteligência artificial
Quando recursos de IA forem utilizados, mensagens enviadas ao SinCo Assistente e o texto extraído de editais poderão ser encaminhados ao Cloudflare Workers AI para processamento. No Leitor de Editais, o PDF original é aberto e extraído no navegador; a implementação atual envia apenas o texto das páginas selecionadas, não armazena o arquivo PDF no banco e registra metadados de uso (modelo, quantidade de caracteres, status e data), sem guardar o conteúdo do edital na tabela de uso de IA. O chat não mantém histórico persistente nesta versão. A interface solicita autorização específica e revogável antes do primeiro envio. A autorização é registrada em `user_consents` com versão da política e evento de auditoria; a API verifica o consentimento mais recente antes de cada chamada. A revogação impede novos envios. O usuário pode continuar usando os recursos que não dependem de IA. Antes do lançamento, a organização deverá confirmar documentalmente termos de tratamento, retenção, localização e eventual transferência internacional com o fornecedor.

## 4. Compartilhamento
O compartilhamento deverá se limitar a fornecedores necessários à hospedagem, banco de dados, autenticação, notificações e IA, mediante avaliação contratual e de segurança. A integração atual de IA utiliza Cloudflare Workers AI quando as credenciais são configuradas no servidor. A hospedagem e o banco de produção ainda precisam ser definidos e contratados. Não declarar transferências internacionais, regiões de processamento ou prazos do fornecedor sem confirmação documental.

## 5. Retenção e exclusão
Os dados devem ser mantidos pelo período necessário às finalidades informadas ou às obrigações legais. A plataforma deverá oferecer mecanismos para acesso, correção, exportação e solicitação de exclusão, respeitadas as hipóteses legais de retenção.

## 6. Segurança
São previstas medidas como controle de acesso, criptografia em trânsito, proteção de credenciais, registros de auditoria, backups e monitoramento. Nenhuma medida elimina integralmente riscos de segurança.

## 7. Direitos do titular
O titular poderá exercer os direitos previstos na LGPD por canal de atendimento que deverá ser informado antes do lançamento.

## 8. Cadastro e fase de pré-lançamento

O cadastro público permanece desativado no ambiente de pré-lançamento. A ativação dependerá da conclusão das etapas obrigatórias de infraestrutura, segurança, conteúdo e revisão jurídica. O acesso de contas já existentes permanece sujeito à autenticação normal.

## 9. Controlador e contato
Nome empresarial, CNPJ, endereço, encarregado (quando aplicável) e canal de privacidade deverão ser inseridos após definição formal do controlador.
