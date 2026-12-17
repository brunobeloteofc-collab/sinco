# SinCo

Plataforma inteligente de preparação para concursos públicos. O repositório reúne a interface web e a primeira estrutura de API.

## Tecnologias
- Web: React, TypeScript e Vite
- API: Node.js, Express e TypeScript
- Dados: PostgreSQL
- Segurança inicial: bcrypt para senhas, tokens de sessão aleatórios armazenados somente como HMAC, cookies HttpOnly, Helmet, CORS restrito e limitação de tentativas de autenticação.

## Desenvolvimento local

Requisitos: Node.js 20+ e PostgreSQL.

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
- GET/POST /api/study/sessions: histórico e registro de sessões de estudo.
- GET/POST /api/diary: histórico e registro no diário.
- GET /api/questions e POST /api/questions/:questionId/attempt: questões revisadas e tentativas.
- GET /api/dashboard/summary: indicadores pessoais de estudo.

## Banco de dados
A migração inicial cria usuários, sessões, consentimentos, preferências e eventos de auditoria. Os registros de consentimento foram separados dos dados de perfil para permitir trilha de alterações.

## Estado do projeto
O dashboard e as preferências visuais já possuem uma camada demonstrativa no navegador. A estrutura de API, autenticação e banco foi adicionada ao repositório, mas ainda precisa ser instalada, compilada e testada com PostgreSQL real. A interface já possui cadastro/login, restauração de sessão e sincronização inicial do perfil e das preferências com a API. Também faltam verificação e recuperação de e-mail, gestão de sessões, fluxos LGPD completos, testes automatizados, integração automatizada de fontes oficiais, aplicação móvel e implantação. Não use esta versão como serviço público até concluir testes, revisão de segurança e configuração de produção.

## Segurança e configuração
Nunca coloque segredos reais no Git. Em produção, use HTTPS, configure as variáveis no provedor de hospedagem, restrinja a origem web e configure backups e monitoramento do banco.


## Documentos jurídicos
As minutas em `docs/TERMS_DRAFT.md` e `docs/PRIVACY_DRAFT.md` são rascunhos técnicos para revisão. Não representam documentos jurídicos finais nem devem ser publicados sem completar os dados do controlador, fornecedores, canais de atendimento e regras operacionais.

## Testes
Execute `npm run test:server` para os testes unitários das utilidades de sessão. Execute `npm run build` e `npm run build:server` antes de cada implantação.
