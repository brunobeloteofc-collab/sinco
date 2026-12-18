# Checklist de liberação do SinCo

Este documento separa a conclusão técnica do beta fechado da autorização para abertura pública. Marque cada item somente após evidência verificável.

## 1. Build e infraestrutura
- [x] Build do frontend e da API executado pelo CI.
- [x] API e frontend preparados para servir na mesma origem.
- [x] Endpoint de saúde verifica API e conexão PostgreSQL.
- [x] Migrações executadas automaticamente no início do serviço.
- [x] Blueprint inicial do Render versionada.
- [x] Serviço web implantado no Render e deploy mais recente concluído com status `live` (plano Free; pré-visualização, não produção).
- [x] Banco Neon dedicado ao SinCo conectado; migrações existentes executadas na inicialização.
- [ ] Blueprint validada no Render e aplicada ao workspace correto.
- [ ] Serviço web em plano adequado ao tráfego, sem suspensão por inatividade.
- [ ] PostgreSQL em plano pago persistente, com backups automáticos e retenção confirmada.
- [ ] Política de recuperação testada com restauração real de backup.
- [ ] Domínio próprio, DNS e monitoramento configurados.

## 2. Segurança e contas
- [x] Senhas protegidas com bcrypt e sessões por token aleatório armazenado como HMAC.
- [x] Cookies HttpOnly e Secure em produção.
- [x] Limitação de tentativas de autenticação e validação de origem.
- [x] Controle de acesso administrativo no servidor.
- [ ] Testes de integração de cadastro, login, logout, expiração e revogação de sessões.
- [x] Bootstrap do primeiro superadministrador por e-mail configurado, link de 15 minutos e bloqueio após existir um superadministrador.
- [x] Verificação de e-mail no cadastro público, com link único de 24 horas e bloqueio de login até confirmação; entrega operacional depende de credenciais e domínio remetente.
- [x] API de recuperação de senha com token de uso único, expiração de uma hora e revogação de todas as sessões; entrega do e-mail depende de credenciais do provedor.
- [x] Convites de beta por token único, vinculados ao e-mail e com expiração de sete dias (ativação operacional ainda bloqueada).
- [x] Adaptador de e-mail transacional Resend; credenciais e domínio remetente ainda não configurados.
- [ ] Revisão independente de segurança e teste de abuso/rate limit.
- [ ] Segredos de produção configurados no provedor, nunca no repositório.
- [x] Cadastro público bloqueado por padrão no ambiente de pré-lançamento; reabertura exige configuração explícita.

## 3. Dados e LGPD
- [x] Rotas iniciais de exportação de dados e solicitação de exclusão.
- [ ] Revisar e completar Termos de Uso e Política de Privacidade com controlador, fornecedores, retenção e canais de contato.
- [ ] Validar os textos jurídicos com profissional responsável antes da publicação.
- [ ] Implementar e testar o fluxo operacional de atendimento e conclusão de pedidos de titulares.
- [ ] Confirmar contratos, subprocessadores e transferências de dados com fornecedores.
- [x] Consentimento explícito e revogável para processamento por IA, verificado pela API antes das rotas de IA; a integração ainda depende de credenciais Cloudflare válidas.
- [ ] Definir política de retenção e descarte de logs e dados pessoais.

## 4. Conteúdo e aprendizagem
- [x] Questões oficiais e questões elaboradas/revisadas identificadas separadamente na API.
- [x] Oportunidades públicas limitadas a registros verificados.
- [ ] Cadastrar lote inicial de concursos com fonte, data de verificação, status e responsável.
- [ ] Cadastrar lote inicial de questões com gabarito revisado e fonte/licença.
- [ ] Cadastrar materiais com licença e proveniência confirmadas.
- [ ] Testar todos os módulos de estudo com contas novas e dados reais de teste.
- [ ] Definir rotina operacional para revisão e atualização de concursos, questões e materiais.
- [ ] Não apresentar conteúdo de demonstração como oportunidade real ou questão oficial.

## 5. IA e editais
- [ ] Configurar e testar credenciais Cloudflare no ambiente de produção (as variáveis de conta e token ainda não estão configuradas).
- [ ] Confirmar modelo, limites, custo, retenção e termos do fornecedor.
- [ ] Testar limites de uso, falhas, timeouts e indisponibilidade do provedor.
- [ ] Validar análise de edital em PDFs variados e conferir referências de página.
- [ ] Validar aviso claro de que respostas de IA precisam ser conferidas em fontes oficiais.

## 6. Testes de lançamento
- [x] CI: instalação, relatório de advisories, build web, build API e testes de utilitários.
- [x] Auditoria npm do commit validado sem vulnerabilidades reportadas.
- [x] Build Android debug gerado pelo GitHub Actions; artefato disponível para testes internos por prazo limitado. Não equivale a teste em aparelho físico nem a release assinada.
- [ ] Testes ponta a ponta em desktop e celular.
- [ ] Instalar e validar em aparelhos Android reais.
- [ ] Testes de acessibilidade, navegação por teclado, leitores de tela e contraste.
- [ ] Testes de carga e limites de recursos do plano contratado.
- [ ] Teste de ponta a ponta: cadastro → estudo → questões → diário → calendário → exportação de dados → exclusão.
- [ ] Verificar logs, alertas, monitoramento e procedimento de resposta a incidentes.
- [ ] Aprovação formal para beta fechado.
- [ ] Aprovação formal para abertura pública.

## Regra de lançamento
Não abrir cadastro público nem inserir dados pessoais reais enquanto os itens obrigatórios de infraestrutura, segurança, LGPD, conteúdo e testes não estiverem concluídos. A versão Free do Render serve apenas para pré-visualização: o serviço pode suspender por inatividade e o banco Neon Free tem limites de uso e não substitui uma política de backup e recuperação testada.
