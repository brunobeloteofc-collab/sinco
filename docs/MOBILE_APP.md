# Aplicativo móvel SinCo

## Estratégia
O aplicativo Android usa Capacitor para empacotar a interface React/Vite já compartilhada com a versão web. O backend PostgreSQL e a API Express permanecem centralizados; conta, planos de estudo e demais dados não são duplicados entre plataformas.

- Identificador Android: `com.sinco.concurseiro`
- Nome exibido: `SinCo`
- Origem da API no build Android: `https://sinco-9wjf.onrender.com/api`
- Navegação e componentes: mesma base React da versão web, com comportamento responsivo e áreas seguras de tela.
- Sessão nativa: a API aceita as origens `https://localhost` (Android) e `capacitor://localhost` (iOS); cookies de produção usam `SameSite=None; Secure`. No Android, a atividade nativa habilita cookies de terceiros apenas no WebView do SinCo, pois o host local do app e a API hospedada são origens distintas. A API mantém CORS restrito às origens web e nativas autorizadas.

## Gerar o projeto Android localmente
Requisitos: Node.js 22+, Android Studio, Android SDK e JDK 21.

1. Instale as dependências: `npm install`.
2. Gere os arquivos web apontando para a API publicada: `VITE_API_URL=https://sinco-9wjf.onrender.com/api npm run build`.
3. Gere o projeto nativo: `npx cap add android` (somente na primeira vez).
4. Sincronize os recursos: `npx cap sync android`.
5. Aplique a atividade Android personalizada que mantém a sessão da API: `mkdir -p android/app/src/main/java/com/sinco/concurseiro && cp native/android/MainActivity.java android/app/src/main/java/com/sinco/concurseiro/MainActivity.java`.
6. Abra no Android Studio: `npx cap open android`.
7. Para gerar APK debug pelo terminal: `cd android && ./gradlew assembleDebug`.

## APK automatizado
O workflow `.github/workflows/android.yml` compila um APK debug em pushes relevantes para `main` ou manualmente pela aba Actions do GitHub. O APK fica disponível como artefato `sinco-android-debug` por 14 dias.

**O APK debug é apenas para testes internos.** Ainda não é uma versão assinada para distribuição na Play Store. A publicação exige identidade visual nativa final, chave de assinatura protegida, política de privacidade pública, testes em aparelhos reais, revisão de acessibilidade e estabilidade, além da configuração de conta e trilha de publicação Google Play.

## Próximas etapas técnicas
- Validar build Android e instalar em dispositivo físico.
- Revisar navegação de retorno, teclado, rotação, áreas seguras e comportamento em rede instável.
- Validar login, encerramento e persistência da sessão no WebView Android.
- Refinar e validar a tela nativa de abertura em aparelhos reais.
- Configurar assinatura de release e pipeline AAB quando a versão beta estiver aprovada.
- Avaliar iOS após estabilizar Android; a arquitetura Capacitor já permite compartilhar a interface.

## Limites atuais
O app está em fase inicial de empacotamento. O workflow gera um APK de depuração, não uma versão pronta para usuários finais. A API continua hospedada no Render e depende da disponibilidade do serviço e do banco Neon. O registro público permanece desativado no ambiente de produção.

## Identidade nativa do Android

O fluxo de compilação copia os recursos adaptativos de ícone e a arte vetorial de abertura do Alex para o projeto Android gerado pelo Capacitor. O ícone adaptativo usa a coruja Alex com óculos dourados e gravata-borboleta, sobre fundo azul-marinho. Em versões anteriores ao Android 12, a tela de abertura usa o recurso vetorial `drawable/alex_splash.xml`, configurado com escala `CENTER_INSIDE`. No Android 12 ou superior, o sistema operacional controla a tela inicial e apresenta o ícone adaptativo do aplicativo por meio da API nativa de splash screen. A compatibilidade visual deve ser conferida em diferentes launchers e versões do Android antes da distribuição.

## Resiliência de rede

As consultas HTTP idempotentes (GET/HEAD) fazem até duas novas tentativas após falhas de conexão ou respostas transitórias 502, 503 e 504, com pequenos intervalos progressivos. Operações que alteram dados não são repetidas automaticamente, evitando duplicidade em ações como criar registros, enviar mensagens ou efetuar alterações. O aviso de ausência de conexão informa que recursos dependentes do servidor podem ficar indisponíveis; o aplicativo ainda não oferece sincronização offline.
