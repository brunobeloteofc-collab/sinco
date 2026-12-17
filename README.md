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

## Estado do projeto
O projeto já contém interface web, API Express, migrações PostgreSQL, autenticação por sessão, gestão de perfil e preferências, planos e sessões de estudo, diário editável, banco de questões revisadas, favoritos de oportunidades, central de notificações, tutoria conversacional Cloudflare Workers AI, calendário pessoal e rotas administrativas protegidas por permissões. A interface inclui múltiplos planos semanais com data-alvo, sessões vinculadas e progresso semanal mensurável, prática de questões com separação entre provas oficiais e questões elaboradas/revisadas e links para as fontes oficiais, consulta e cadastro administrativo de oportunidades, leitor de editais em PDF com análise por páginas, biblioteca de materiais com fonte e licença, calendário pessoal com exportação `.ics`, relatório de desempenho, comunidade moderada com grupos públicos e privados, e Mundo do Alex com conquistas e itens cosméticos desbloqueados por SinCoins. A IA depende das credenciais Cloudflare no servidor; o chat não mantém histórico persistente e ainda não consulta automaticamente legislação ou editais. O banco de oportunidades e questões depende de cadastro por equipe autorizada; ainda não existe robô de coleta automática. Permanecem pendentes coleta automatizada de fontes oficiais, verificação e recuperação de e-mail, fluxos LGPD completos, aplicativo móvel, ampliação do painel administrativo, implantação e testes de produção com PostgreSQL real. Não use esta versão como serviço público até concluir testes, revisão de segurança e configuração de produção.

## Segurança e configuração
Nunca coloque segredos reais no Git. Em produção, use HTTPS, configure as variáveis no provedor de hospedagem, restrinja a origem web e configure backups e monitoramento do banco.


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

## Testes
Execute `npm run test:server` para os testes unitários das utilidades de sessão. Execute `npm run build` e `npm run build:server` antes de cada implantação.
