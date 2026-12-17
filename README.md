# SinCo

Plataforma inteligente de preparação para concursos públicos. O repositório reúne a interface web e a primeira estrutura de API.

## Tecnologias
- Web: React, TypeScript e Vite
- API: Node.js, Express e TypeScript
- Dados: PostgreSQL
- Segurança inicial: bcrypt para senhas, tokens de sessão aleatórios armazenados somente como HMAC, cookies HttpOnly, Helmet, CORS restrito e limitação de tentativas de autenticação.

## Desenvolvimento local

Requisitos: Node.js 22.13+ e PostgreSQL.

1. Instale dependências: `npm install`.
2. Copie `.env.example` para `.env`.
3. Inicie PostgreSQL local com `docker compose up -d database` ou use uma instância PostgreSQL existente.
4. Configure `DATABASE_URL=postgresql://sinco:local-sinco-dev@localhost:5432/sinco`, `WEB_ORIGIN` e um `SESSION_SECRET` aleatório com pelo menos 32 caracteres.
5. Aplique as migrações automaticamente: `npm run db:migrate`.
6. Para ativar a IA, configure `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_TEXT_MODEL` no ambiente do servidor. O token deve permanecer somente no backend.
7. Inicie a API: `npm run dev:server`.
8. Em outro terminal, inicie a interface: `npm run dev`.

A API usa a porta 4000 por padrão e disponibiliza `GET /api/health`.

## Endpoints iniciais
- `POST /api/auth/register`: cria conta e sessão. Exige aceite explícito dos termos e senha com no mínimo 12 caracteres.
- `POST /api/auth/login`: autentica e cria sessão.
- `GET /api/auth/me`: consulta a sessão atual.
- `POST /api/auth/logout`: encerra a sessão atual.
- GET/PATCH /api/account/profile: consulta e atualiza perfil.
- GET/PUT /api/account/preferences: sincroniza preferências.
- GET /api/account/export: exporta dados pessoais em JSON.
- POST /api/account/deletion-request: registra solicitação de exclusão para análise.
- GET /api/opportunities e GET /api/opportunities/:id: consulta oportunidades cadastradas e verificadas.
- Rotas de favoritos em /api/opportunities/:id/favorite.
- GET /api/account/sessions e DELETE /api/account/sessions/:sessionId: consulta e encerramento de sessões.
- GET/POST /api/study/plans e rotas /api/study/plans/:planId/items: planos e atividades semanais.
- GET /api/subjects: catálogo inicial de disciplinas.
- POST /api/assistant/chat: tutoria conversacional via Cloudflare Workers AI, com cota inicial de 30 respostas em 24 horas.
- POST /api/assistant/analyze-edital: análise de texto extraído localmente de PDFs, com referências de página e cota compartilhada de IA.
- GET/POST /api/study/sessions: histórico e registro de sessões de estudo.
- GET/POST /api/diary: histórico e registro no diário.
- GET /api/questions e POST /api/questions/:questionId/attempt: questões revisadas e tentativas.
- GET /api/dashboard/summary: indicadores pessoais de estudo.
- GET /api/performance: histórico de estudo, tendências diárias, desempenho por disciplina e atividades recentes.
- GET /api/library/resources e POST /api/admin/library/resources: biblioteca de materiais revisados, com fonte oficial e licença/condição de uso.
- GET /api/calendar e POST/PATCH/DELETE /api/calendar/events: agenda pessoal e datas de provas/prazos dos concursos salvos.
- GET/POST /api/community/posts e POST /api/community/posts/:postId/report: feed, publicações e denúncias.
- GET/POST /api/community/groups, POST /api/community/groups/:groupId/join, POST /api/community/groups/join-by-code e DELETE /api/community/groups/:groupId/leave: grupos públicos e privados, convites e participação.
- GET/PATCH /api/admin/community/reports e PATCH /api/admin/community/posts/:postId: fila de moderação e ações administrativas.
- PATCH/DELETE /api/diary/:entryId: edição e exclusão de registros pessoais.
- GET /api/notifications, PATCH /api/notifications/:notificationId/read e POST /api/notifications/read-all: central de notificações.
- GET /api/gamification/summary: saldo SinCoins, conquistas e histórico de recompensas.
- GET/PATCH /api/alex/profile, GET /api/alex/store e POST /api/alex/store/:itemId/unlock: personalização e inventário cosmético do Alex.
- GET /api/admin/capabilities e GET /api/admin/sources: permissões e fontes oficiais ativas para a equipe.

## Banco de dados
A migração inicial cria usuários, sessões, consentimentos, preferências e eventos de auditoria. Os registros de consentimento foram separados dos dados de perfil para permitir trilha de alterações.

## Estado do projeto e escopo de lançamento
O repositório contém uma versão web funcional em evolução, API Express, migrações PostgreSQL e módulos de autenticação, planejamento e histórico de estudos, diário, questões, oportunidades verificadas, favoritos, notificações, IA, leitor de editais, biblioteca, calendário, desempenho, comunidade moderada, gamificação e Mundo do Alex. O frontend pode ser servido pela própria API em produção, usando `/api` na mesma origem. O endpoint `/api/health` verifica também a conexão com o banco.

**Importante: esta é uma versão de pré-lançamento, não uma produção pública pronta.** A Blueprint `render.yaml` está configurada para validação inicial com planos Free. O PostgreSQL Free expira após 30 dias e não oferece backups; o serviço web Free pode dormir após inatividade. Faça upgrade para recursos pagos persistentes antes de armazenar dados reais ou abrir inscrições públicas. A IA exige credenciais Cloudflare no servidor. O cadastro de concursos, questões oficiais e materiais depende de equipe autorizada; ainda não existe coleta automatizada contínua. Também faltam validação operacional em ambiente real, revisão jurídica final dos Termos e da Política de Privacidade, canal de atendimento ao titular, confirmação dos fluxos de exclusão LGPD, verificação/recuperação de e-mail e testes de restauração de backup. O aplicativo Android/iOS permanece fora do primeiro lançamento web.

**Meta da primeira versão:** lançar primeiro a plataforma web responsiva em beta fechado, com contas de teste, dados de demonstração claramente identificados e recursos essenciais validados. A abertura pública só deve ocorrer após concluir os itens de `docs/RELEASE_CHECKLIST.md`.

## Segurança e configuração
Nunca coloque segredos reais no Git. Em produção, use HTTPS, configure as variáveis no provedor de hospedagem, restrinja a origem web e configure backups e monitoramento do banco.


## SinCo Plus

A política comercial inicial e os preços de lançamento do SinCo Plus estão documentados em `docs/SINCO_PLUS_PRICING.md`.

## Documentos jurídicos
As minutas em `docs/TERMS_DRAFT.md` e `docs/PRIVACY_DRAFT.md` são rascunhos técnicos para revisão. Não representam documentos jurídicos finais nem devem ser publicados sem completar os dados do controlador, fornecedores, canais de atendimento e regras operacionais.

## Acesso administrativo

As permissões são atribuídas diretamente por operador autorizado no banco, nunca pelo próprio usuário. Após criar a conta administrativa, associe-a ao papel adequado com SQL controlado:

```sql
INSERT INTO user_admin_roles (user_id, role_id)
SELECT users.id, roles.id
FROM users
JOIN admin_roles roles ON roles.role_key = 'super_admin'
WHERE users.email = 'EMAIL-ADMINISTRADOR';
```

Use o e-mail real da conta administrativa somente no ambiente seguro do banco. A API verifica permissões no servidor e registra operações administrativas na trilha de auditoria.

## Implantação no Render
A configuração inicial está em `render.yaml`. Ela cria um serviço web Node e PostgreSQL na região Ohio, executa as migrações no início e verifica API + banco em `/api/health`. Aplique a Blueprint somente após revisar os recursos e custos no painel Render. Os planos Free configurados são exclusivamente para pré-visualização; o banco Free expira em 30 dias e não possui backups. Antes de produção, altere o banco para plano pago persistente com backups e o serviço web para plano pago. Configure `CLOUDFLARE_ACCOUNT_ID` e `CLOUDFLARE_API_TOKEN` no ambiente do serviço para ativar a IA. Não compartilhe esses segredos no GitHub.

## Testes
Execute `npm run test:server` para os testes unitários das utilidades de sessão. Execute `npm run build` e `npm run build:server` antes de cada implantação. A aprovação do CI não substitui testes de integração com PostgreSQL real nem testes ponta a ponta no navegador.


## Aplicativo Android

A estrutura inicial do app Android com Capacitor, instruções de build e limitações do APK de testes está em `docs/MOBILE_APP.md`.
