# Plano operacional do beta do SinCo

Este plano orienta a abertura controlada do beta. **O beta não é sinônimo de liberar o cadastro público**: a primeira coorte deve ser pequena, convidada e acompanhada, com capacidade de suspender novos acessos imediatamente.

## 1. Modalidades de acesso

1. **Pré-lançamento fechado (estado atual):** cadastro público desabilitado. A equipe testa com contas internas e dados fictícios.
2. **Beta por convite:** liberar apenas após todos os bloqueadores mínimos da seção 2. Convites individuais, revogáveis e de uso único; não publicar links ou códigos compartilháveis.
3. **Beta ampliado:** aumentar a coorte em etapas, somente após revisar erros, suporte, custos, privacidade e qualidade dos dados.
4. **Cadastro público:** decisão separada, após aprovação formal de infraestrutura, segurança, LGPD, conteúdo e operação.

Não alterar `ALLOW_PUBLIC_REGISTRATION` para `true` como atalho para o beta. O mecanismo de convite precisa ser implementado e testado antes de convidar usuários externos.

## Estado de implementação (18/12/2026)

- [x] Estrutura PostgreSQL para tokens de ação de conta, convites beta e auditoria de entrega de e-mail.
- [x] Tokens de ação gerados com CSPRNG e armazenados como HMAC, nunca em texto puro.
- [x] Adaptador transacional de e-mail com Resend, com falha fechada quando não há credenciais.
- [x] Rota de criação/revogação de convites com verificação de permissão administrativa.
- [x] Cadastro por convite de uso único, vinculado ao e-mail destinatário e com validade de sete dias.
- [x] Interface preparada para abrir cadastro a partir de link individual de convite.
- [x] Bootstrap do primeiro superadministrador por link enviado ao e-mail configurado, de uso único e validade de 15 minutos.
- [ ] Configurar e validar domínio remetente e credenciais Resend no ambiente de produção.
- [x] API de solicitação e redefinição de senha implementada; interface de recuperação adicionada.
- [x] Implementar verificação de e-mail para cadastros públicos com token de uso único e expiração de 24 horas.
- [ ] Provisionar primeiro administrador por procedimento seguro e auditável.
- [ ] Configurar no Render o e-mail inicial do administrador (SINCO_BOOTSTRAP_ADMIN_EMAIL), a chave Resend, remetente verificado e APP_BASE_URL.
- [ ] Concluir a ativação do primeiro superadministrador pelo link enviado ao e-mail configurado.
- [ ] Concluir testes de integração e testes ponta a ponta do fluxo de convite.

## Configuração operacional necessária no Render

- Definir `RESEND_API_KEY`, `EMAIL_FROM` (domínio autenticado no Resend), `APP_BASE_URL` e `SINCO_BOOTSTRAP_ADMIN_EMAIL` no serviço web. Nunca colocar a chave em variáveis `VITE_*` ou no repositório.
- Acesse a aplicação e use **Ativar conta administradora inicial**; o link de ativação é enviado somente ao e-mail configurado, expira em 15 minutos e só funciona enquanto não houver superadministrador.
- Depois de ativado o primeiro administrador, a opção de bootstrap desaparece da interface. O administrador poderá emitir convites somente quando as aprovações jurídicas e variáveis de beta estiverem configuradas.
- Não habilitar `ALLOW_PUBLIC_REGISTRATION` para abrir o beta. Convites e cadastro público possuem controles separados.

## 2. Bloqueadores mínimos antes do primeiro usuário externo

- [ ] Termos de Uso e Política de Privacidade finalizados, com identificação do controlador, contato, finalidades, bases legais, fornecedores, retenção, direitos e transferências internacionais; revisão jurídica concluída.
- [ ] Verificação de e-mail funcional e testada; recuperação de senha segura e testada.
- [ ] Convites individuais de uso único, com hash no banco, validade, revogação, limite de tentativas e auditoria.
- [ ] Fluxos de cadastro, login, logout, expiração, revogação, exclusão e exportação testados em ambiente de teste.
- [ ] Revisão independente de segurança, incluindo autorização por objeto, abuso de endpoints, rate limits, CSRF/CORS e exposição de dados.
- [ ] Backup automático contratado e restauração real testada; procedimento de incidente e contato de suporte definidos.
- [ ] Política de retenção e descarte aplicada a logs, contas, anexos e dados de IA.
- [ ] Avisos de beta, limitações, canal de suporte e consentimentos apresentados antes da coleta.
- [ ] Testes ponta a ponta em navegadores desktop e aparelhos móveis; acessibilidade básica validada.
- [ ] Conteúdo inicial revisado: nenhuma oportunidade ou questão demonstrativa pode parecer oficial ou atual sem fonte e verificação.

## 3. Controles de infraestrutura

- Manter o cadastro fechado até que o fluxo de convite esteja implantado e testado.
- O Render Free atual é apenas pré-visualização: pode suspender por inatividade e não oferece a resiliência operacional necessária para um beta com dados pessoais.
- Migrar o serviço e o PostgreSQL para planos com disponibilidade e backups adequados ao grupo piloto.
- Configurar domínio, TLS, monitoramento de disponibilidade, alertas de erro e orçamento/limites do provedor de IA.
- Guardar segredos somente no cofre de variáveis do provedor; nunca no GitHub, frontend ou logs.
- Ter um procedimento documentado para suspender convites/cadastros e revogar sessões em caso de incidente.

## 4. Operação do piloto

- Começar com uma coorte pequena, definida pela equipe, e ampliar gradualmente após cada revisão.
- Usar dados fictícios nos testes internos. Não solicitar documentos pessoais ou dados sensíveis sem necessidade e justificativa.
- Informar claramente que se trata de versão beta, que recursos podem mudar e como reportar falhas.
- Acompanhar semanalmente: disponibilidade, erros por rota, falhas de autenticação, latência, custos de IA, solicitações de titulares, tickets e feedback.
- Não utilizar dados pessoais de usuários para treinamento de modelos. Qualquer envio a provedor externo deve permanecer opcional, explícito e revogável.
- Registrar decisões de ampliar, pausar ou encerrar a coorte, com responsável e evidências.

## 5. Critérios para ampliar ou abrir publicamente

Ampliar somente quando não houver falhas críticas ou altas abertas, os fluxos essenciais estiverem estáveis, os pedidos de suporte estiverem sendo atendidos, a restauração de backup tiver sido comprovada e os custos estiverem dentro do orçamento.

A abertura pública exige nova aprovação formal e todos os itens obrigatórios de `docs/RELEASE_CHECKLIST.md` concluídos. Um deploy com status `live`, isoladamente, não representa autorização para lançamento.
