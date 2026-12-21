# Política de Privacidade do SinCo — versão provisória do beta fechado

**Status:** versão provisória aprovada pelo responsável para uso exclusivamente no beta fechado em 21/12/2026; não constitui revisão ou validação jurídica profissional. Detalhes operacionais e documentos dos fornecedores ainda devem ser confirmados antes da abertura pública. **Controlador:** Bruno Eduardo Ribeiro Belote, pessoa física.

## 1. Dados tratados
A plataforma poderá tratar dados de cadastro, preferências, atividades de estudo, registros do diário, interações com assistentes, dados técnicos de sessão e registros de segurança, conforme os recursos efetivamente utilizados.

## 2. Finalidades
Os dados poderão ser utilizados para autenticação, funcionamento da conta, sincronização de preferências, organização dos estudos, personalização opcional, segurança, prevenção de abuso e cumprimento de obrigações legais.

## 3. Inteligência artificial
Quando recursos de IA forem utilizados, mensagens enviadas ao SinCo Assistente e o texto extraído de editais poderão ser encaminhados ao Cloudflare Workers AI para processamento. No Leitor de Editais, o PDF original é aberto e extraído no navegador; a implementação atual envia apenas o texto das páginas selecionadas, não armazena o arquivo PDF no banco e registra metadados de uso (modelo, quantidade de caracteres, status e data), sem guardar o conteúdo do edital na tabela de uso de IA. O chat não mantém histórico persistente nesta versão. A interface solicita autorização específica e revogável antes do primeiro envio. A autorização é registrada em `user_consents` com versão da política e evento de auditoria; a API verifica o consentimento mais recente antes de cada chamada. A revogação impede novos envios. O usuário pode continuar usando os recursos que não dependem de IA. Antes do lançamento, devem ser confirmados documentalmente os termos de tratamento, retenção, localização e eventual transferência internacional com o fornecedor.

## 4. Compartilhamento
O compartilhamento deverá se limitar a fornecedores necessários à hospedagem, banco de dados, autenticação, notificações e IA, mediante avaliação contratual e de segurança. A integração atual de IA utiliza Cloudflare Workers AI quando as credenciais são configuradas no servidor. A aplicação está hospedada no Render e utiliza banco PostgreSQL na Neon. O envio de e-mails transacionais utiliza Resend. A operação desses fornecedores pode envolver tratamento ou transferência internacional; regiões, papéis contratuais, subprocessadores e salvaguardas aplicáveis devem ser confirmados nas condições e documentos vigentes de cada fornecedor antes da publicação definitiva. Não declarar localização exata ou prazo de retenção sem confirmação documental.

## 5. Retenção e exclusão
Os dados devem ser mantidos pelo período necessário às finalidades informadas ou às obrigações legais. Os prazos específicos por categoria de dado e os procedimentos de descarte devem ser documentados antes da publicação definitiva. A plataforma deverá oferecer mecanismos para acesso, correção, exportação e solicitação de exclusão, respeitadas as hipóteses legais de retenção.

## 6. Segurança
São previstas medidas como controle de acesso, criptografia em trânsito, proteção de credenciais, registros de auditoria, backups e monitoramento. Nenhuma medida elimina integralmente riscos de segurança. O ambiente atual utiliza planos gratuitos de hospedagem e banco de dados, sujeitos a limites, suspensão por inatividade e recursos de disponibilidade/backup inferiores aos de planos pagos. O beta será restrito e acompanhado; não se promete disponibilidade ininterrupta.

## 7. Direitos do titular e contato
Para solicitações sobre privacidade, proteção de dados e exercício dos direitos previstos na LGPD, o titular poderá contatar: **brunobeloteofc@gmail.com**. As solicitações serão analisadas e respondidas nos prazos e limites da legislação aplicável.

## 8. Cadastro e fase beta
O cadastro público permanece desativado. O acesso beta, quando autorizado, será restrito a convites individuais, revogáveis e de uso único. A ativação não representa abertura pública. O acesso de contas já existentes permanece sujeito à autenticação normal.

## 9. Controlador
**Controlador:** Bruno Eduardo Ribeiro Belote (pessoa física).
**Contato de privacidade:** brunobeloteofc@gmail.com

Antes da publicação definitiva, confirmar fornecedores e subprocessadores, bases legais por finalidade, prazos de retenção, transferências internacionais, procedimentos de atendimento e eventual necessidade de encarregado, além de submeter o texto à revisão jurídica.
