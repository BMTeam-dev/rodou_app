# Tarefa 38: Política de privacidade

**Parte do app concluída e página publicada em 22/12/2026:** https://bmteam-dev.github.io/rodou_app_privacy_page/. Faltam as conferências 👤 em "Pendente". Código em:
- `src/features/privacy/usePrivacy.ts` e a seção "Privacidade" em Ajustes;
- `src/configs/privacy.ts`: o endereço da página;
- `analyticsEnabled` no slice `persisted`.

O texto da política fica **fora deste repositório**, no projeto `rodou_app_privacy_page`.

## Contexto

F8 pede o link da política em Ajustes, e a Play Store exige a página publicada. O conteúdo segue `docs/11-eventos-analytics.md`.

## Decisões

| Decisão | Motivo |
|---|---|
| Página num projeto separado | Decidido em 22/12/2026: aqui fica só o código do app. A página também precisa ser pública, e este repositório deve virar privado (tarefa 5) |
| GitHub Pages, em `bmteam-dev.github.io/rodou_app_privacy_page/` | É gratuito e estável. Se o nome do app mudar (P3) depois do lançamento, o repositório **não** pode ser renomeado: quebraria o link dos apps já instalados |
| BMTeam como responsável e bmteamdev@gmail.com como contato | O mesmo e-mail do "Sugerir melhoria" (C16) |
| Chave "Estatísticas de uso" em Ajustes, ligada por padrão (C19) | Dá à pessoa um jeito real de recusar |
| A chave não desliga os relatórios de erro, e a política diz isso | Eles servem para corrigir falhas |
| O Firebase muda primeiro; o Redux só depois de dar certo | A chave não pode aparecer desligada com a coleta ligada. O Redux guarda a escolha porque o Firebase não deixa ler a dele |
| Desligar não gera evento | Seria registrar justamente quem pediu para não ser registrado |
| A escolha não vai no backup | É preferência do aparelho, como o "Quero!" |

## Pendente

- 👤 Abrir o link pelo app, com a página já no ar.
- 👤 Revisão jurídica do texto e conferência da retenção no Google Analytics (o texto diz "até 14 meses").

## Como foi verificado

- `yarn typecheck`, `yarn lint` (só o aviso que já existia no `ChipSelector`) e `yarn test` passaram (394 testes).
- Num emulador temporário, com o log do Firebase ligado:
  - com a chave desligada, trocar de tela não enviou nada ("Event not sent since app measurement is disabled");
  - depois de fechar e reabrir, continuou desligada e sem eventos;
  - religar voltou a registrar as telas;
  - "Política de privacidade" abriu o navegador.
- A página publicada responde sem login e é idêntica ao `index.html` do projeto.
- Não conferido: o aviso para aparelho sem navegador.
