# 12. Checklist do iOS

> **iOS está fora do MVP** (`02-escopo-mvp.md`, `08-futuro.md`). Este arquivo só guarda o que foi descoberto. Implementar qualquer item exige antes uma decisão registrada em `10-decisoes.md`.

Em 24/12/2026, o app foi rodado pela primeira vez no simulador (Xcode 27.3, React Native 0.87.1), numa cópia temporária do projeto. Os ajustes feitos lá **não estão neste repositório**: a pasta `ios/` continua como veio do template.

**Resultado:** a tela de Boas-vindas abriu no iPhone 17 com iOS 26.5. No iOS 27.0, o app fecha ao abrir. Nenhum outro fluxo foi testado.

## Problemas que impediram o app de rodar

Na ordem em que apareceram. Todos continuam abertos no repositório.

- [ ] **1. A compilação falha por causa da versão mínima das bibliotecas**
  - Erro: `IPHONEOS_DEPLOYMENT_TARGET is set to 12.0, but the range of supported deployment target versions is 15.0 to 27.3.x`. Algumas usam 9.0.
  - Causa: o Xcode 27 não aceita mínimo abaixo do iOS 15. Afeta GoogleDataTransport, GoogleUtilities, nanopb, PromisesObjC e PromisesSwift, que vêm com o Firebase.
  - Na cópia: mínimo trocado para 15.1 direto no projeto `Pods`, o que se perde a cada `pod install`.
  - Correção: fazer a troca no `post_install` do `ios/Podfile`.
- [ ] **2. A compilação falha no passo do Crashlytics**
  - Erro: `Could not get GOOGLE_APP_ID in Google Services file from build environment`.
  - Causa: o passo que envia símbolos ao Crashlytics não achou um `GoogleService-Info.plist` válido entre os arquivos do projeto.
  - Na cópia: passo desligado.
  - Correção: resolver o item 4 e manter o passo ligado.
- [ ] **3. O app fecha ao abrir no iOS 27**
  - Erro: `EXC_BREAKPOINT` em `UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption`.
  - Causa: o iOS 27 exige o ciclo de vida por *scenes*, e o `AppDelegate.swift` do template cria a janela do jeito antigo.
  - Na cópia: não resolvido. O app foi aberto no iOS 26.5, que ainda aceita.
  - Correção: criar um `SceneDelegate`, declarar `UIApplicationSceneManifest` no `Info.plist` e conferir o que o React Native recomenda para a versão em uso.

## Configuração que faltava

Itens resolvidos na cópia antes da primeira compilação. Por isso, o erro que cada um causaria não chegou a ser visto.

- [ ] **4. Firebase sem configuração no iOS.** O app usa o Analytics e o Crashlytics logo ao abrir.
  - Na cópia: `GoogleService-Info.plist` fictício e coleta automática desligada.
  - [ ] 👤 Registrar o app iOS no console do Firebase e baixar o `GoogleService-Info.plist`
  - [ ] Incluir o arquivo no projeto do Xcode e no `.gitignore`, como o `google-services.json`
  - [ ] Chamar `FirebaseApp.configure()` no `AppDelegate.swift`
- [ ] **5. `Podfile` sem os ajustes do Firebase.**
  - Na cópia: bibliotecas estáticas (`use_frameworks! :linkage => :static`), `$RNFirebaseAsStaticFramework = true` e `$RNFirebaseDisableSPM = true`.
  - [ ] Conferir se o Firebase ainda será distribuído por CocoaPods: o `pod install` avisou que ele está sendo descontinuado
- [ ] **6. ID de publicidade.** Usar `$RNFirebaseAnalyticsWithoutAdIdSupport = true` no `Podfile`, para cumprir a C18 também no iOS.
- [ ] **7. Fonte dos ícones.** Declarar `MaterialDesignIcons.ttf` em `UIAppFonts`, no `Info.plist`.

## Aparência

- [ ] **8. Ícone do app:** o `AppIcon` está vazio, e o iOS mostra o genérico.
- [ ] **9. Splash:** a `LaunchScreen` é a do template. Gerar a do `react-native-bootsplash` para iOS (hoje o `splash:generate` só gera a do Android) e ligá-la na inicialização.
- [ ] **10. Idioma:** o `CFBundleDevelopmentRegion` está em inglês. Trocar para `pt-BR`.

## A testar

Nada desta lista foi conferido no iOS.

- [ ] Onboarding completo, e ele não reaparece depois de fechar o app
- [ ] Turno ao vivo, registro rápido, abastecimento e despesa: criar, editar e excluir
- [ ] Os dados continuam depois de fechar e reabrir (SQLite e MMKV)
- [ ] Formulários com o teclado aberto: o `KeyboardAvoider` usa outro modo no iOS
- [ ] Menu "+" de Hoje e Histórico: fechar sem o botão voltar, que só existe no Android
- [ ] Exportar e importar backup: o compartilhamento e o seletor de arquivos são outros
- [ ] "Sugerir melhoria": abre o e-mail, e o corpo faz sentido sem a versão do Android
- [ ] Política de privacidade e chave "Estatísticas de uso" em Ajustes
- [ ] Áreas seguras (Dynamic Island e barra inferior) em todas as telas
- [ ] Leitor de tela (VoiceOver) e fonte grande

## Antes de publicar

- [ ] 👤 Conta no Apple Developer Program (paga, por ano)
- [ ] 👤 Definir o nome e o identificador (P3) e configurar a assinatura
- [ ] Rever o `PrivacyInfo.xcprivacy` e preencher as informações de privacidade da App Store
- [ ] Atualizar a política de privacidade: hoje ela fala só de Android
- [ ] Atualizar `11-eventos-analytics.md`, que descreve os dados automáticos do Android
