# Plano operacional do beta do SinCo

Este plano orienta a abertura controlada do beta. **O beta não é sinônimo de liberar o cadastro público**: a primeira coorte será pequena, convidada e acompanhada, com capacidade de suspender novos acessos imediatamente.

## 1. Modalidades de acesso

1. **Pré-lançamento fechado (estado atual):** cadastro público desabilitado.
2. **Beta por convite:** acesso limitado a convidados individuais, após os bloqueadores de segurança, operação e revisão documental aplicáveis. Convites revogáveis e de uso único; não publicar links ou códigos compartilháveis.
3. **Beta ampliado:** aumentar a coorte gradualmente, somente após revisar erros, suporte, custos, privacidade e qualidade dos dados.
4. **Cadastro público:** decisão separada, após aprovação formal de infraestrutura, segurança, LGPD, conteúdo e operação.

Não alterar `ALLOW_PUBLIC_REGISTRATION` para `true` como atalho para o beta.

## Decisões operacionais confirmadas
- Em 21/12/2026, o responsável autorizou o uso provisório dos Termos e da Política de Privacidade atuais exclusivamente para o beta fechado por convite; isso não equivale a validação jurídica profissional nem autoriza cadastro público.
- Controlador pessoa física: **Bruno Eduardo Ribeiro Belote**.
- Contato oficial de suporte e privacidade: **brunobeloteofc@gmail.com**.
- O usuário confirmou que a etapa de configuração/validação de e-mail deve ser considerada concluída para fins do checklist operacional. Permanecem necessários testes de entrega e monitoramento contínuo após mudanças de configuração.
- A operação beta deverá permanecer no **Render Free** e banco Neon Free, sem migração para planos pagos nesta fase. Isso é uma escolha consciente de pré-lançamento com limitações: suspensão por inatividade, recursos limitados, sem SLA e sem garantia de backup/restauração apropriados a produção. A coorte deve ser pequena, sem dados sensíveis desnecessários, e os usuários devem ser avisados claramente.
- O cadastro público permanece desativado; não alterar `ALLOW_PUBLIC_REGISTRATION`.

## Estado de implementação (18/12/2026)
- [x] Estrutura PostgreSQL para tokens de ação de conta, convites beta e auditoria de entrega de e-mail.
- [x] Tokens de ação gerados com CSPRNG e armazenados como HMAC.
- [x] Adaptador transacional de e-mail com Resend.
- [x] Rotas de criação/revogação de convites com verificação de permissão administrativa.
- [x] Cadastro por convite de uso único, vinculado ao e-mail destinatário e com validade de sete dias.
- [x] Interface preparada para abrir cadastro a partir de link individual de convite.
- [x] Primeiro superadministrador provisionado.
- [x] API de solicitação e redefinição de senha implementada; interface de recuperação adicionada.
- [x] Verificação de e-mail implementada para cadastros que exigem confirmação.
- [x] Canal de contato oficial definido: brunobeloteofc@gmail.com.
- [x] Etapa de configuração de e-mail considerada concluída conforme confirmação do responsável.
- [ ] Testes ponta a ponta de convite, recuperação e verificação de e-mail com recebimento confirmado.
- [ ] Revisão independente de segurança e testes completos em desktop e aparelhos móveis.
- [ ] Confirmar política de backup/exportação e procedimento de restauração compatível com as limitações dos planos gratuitos.
- [x] Responsável autorizou versões provisórias dos Termos e da Política de Privacidade exclusivamente para o beta fechado; revisão jurídica profissional permanece pendente para abertura pública.

## Configuração operacional no Render
- Manter `RESEND_API_KEY`, `EMAIL_FROM`, `APP_BASE_URL` e `SINCO_BOOTSTRAP_ADMIN_EMAIL` somente no ambiente seguro do Render.
- Não inserir segredos no GitHub, frontend ou logs.
- Não habilitar cadastro público para abrir o beta.
- Antes de habilitar convites, confirmar no painel que as variáveis de aprovação jurídica e beta exigidas pelo backend estão configuradas de forma coerente com a aprovação efetiva dos documentos.
- O beta deve ser suspenso se houver falha crítica de segurança, perda de dados, indisponibilidade persistente ou impossibilidade de atender solicitações dos titulares.

## 2. Bloqueadores mínimos antes do primeiro usuário externo
- [ ] Termos e Política de Privacidade revisados juridicamente e aprovados para publicação.
- [ ] Testes ponta a ponta de convite, cadastro, login, logout, expiração, revogação, recuperação e verificação de e-mail.
- [ ] Revisão independente de segurança, incluindo autorização por objeto, abuso de endpoints, rate limits, CSRF/CORS e exposição de dados.
- [ ] Procedimento de backup/exportação e recuperação testado dentro do que os planos gratuitos permitem; se não houver restauração confiável, informar a limitação e não armazenar conteúdo insubstituível.
- [ ] Avisos de beta, limitações, canal de suporte e consentimentos apresentados antes da coleta.
- [ ] Testes em navegadores desktop e aparelhos móveis; acessibilidade básica validada.
- [ ] Conteúdo inicial revisado: nenhuma oportunidade ou questão demonstrativa pode parecer oficial ou atual sem fonte e verificação.

## 3. Controles de infraestrutura (Render Free + Neon Free)
- Aceitar que o ambiente pode suspender por inatividade, reiniciar e sofrer limites de recursos; não prometer alta disponibilidade ou SLA.
- Monitorar disponibilidade, erros, latência, uso de banco e limites de fornecedores.
- Manter cadastro público desligado e convites limitados a uma pequena coorte.
- Fazer exportações/backup disponíveis e testar recuperação; comunicar explicitamente quaisquer limitações do plano.
- Manter segredos apenas no cofre de variáveis do provedor.
- Ter procedimento para suspender convites/cadastros e revogar sessões em caso de incidente.

## 4. Operação do piloto
- Começar com uma coorte pequena e ampliar somente após revisão.
- Usar dados fictícios nos testes internos. Não solicitar documentos pessoais ou dados sensíveis sem necessidade.
- Informar que se trata de beta, que recursos podem mudar e como reportar falhas.
- Acompanhar semanalmente disponibilidade, erros, falhas de autenticação, latência, custos, solicitações de titulares e feedback.
- Não utilizar dados pessoais de usuários para treinamento de modelos. Qualquer envio a provedor externo deve permanecer opcional, explícito e revogável.

## 5. Critérios para ampliar ou abrir publicamente
Ampliar somente quando não houver falhas críticas ou altas abertas, os fluxos essenciais estiverem estáveis, suporte estiver sendo atendido e a recuperação de dados tiver sido demonstrada dentro das capacidades contratadas.

A abertura pública exige aprovação formal e todos os itens obrigatórios de `docs/RELEASE_CHECKLIST.md` concluídos. Um deploy com status `live`, isoladamente, não representa autorização para lançamento.
