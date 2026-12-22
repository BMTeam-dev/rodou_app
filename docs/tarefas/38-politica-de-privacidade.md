# Tarefa 38: Política de privacidade

**Parte do app concluída em 22/12/2026.** Falta 👤 publicar a página. Código em:
- `src/features/privacy/usePrivacy.ts` e a seção "Privacidade" em Ajustes;
- `src/configs/privacy.ts`: o endereço da página;
- `analyticsEnabled` no slice `persisted`.

O texto da política fica **fora deste repositório**, no projeto `app-motoristas-privacidade`.

## Contexto

F8 pede o link da política em Ajustes, e a Play Store exige a página publicada. O conteúdo segue `docs/11-eventos-analytics.md`.

## Decisões

| Decisão | Motivo |
|---|---|
| Página num projeto separado | Decidido em 22/12/2026: aqui fica só o código do app. A página também precisa ser pública, e este repositório deve virar privado (tarefa 5) |
| GitHub Pages, em `bmteam-dev.github.io/app-motoristas-privacidade/` | É gratuito e estável. O endereço não leva "Rodou", que é provisório (P3): mudar o endereço quebraria o link dos apps já instalados |
| BMTeam como responsável e bmteamdev@gmail.com como contato | O mesmo e-mail do "Sugerir melhoria" (C16) |
| Chave "Estatísticas de uso" em Ajustes, ligada por padrão (C19) | Dá à pessoa um jeito real de recusar |
| A chave não desliga os relatórios de erro, e a política diz isso | Eles servem para corrigir falhas |
| O Firebase muda primeiro; o Redux só depois de dar certo | A chave não pode aparecer desligada com a coleta ligada. O Redux guarda a escolha porque o Firebase não deixa ler a dele |
| Desligar não gera evento | Seria registrar justamente quem pediu para não ser registrado |
| A escolha não vai no backup | É preferência do aparelho, como o "Quero!" |

## Pendente

- 👤 Criar o repositório público, ativar o GitHub Pages e abrir o link pelo app. Até lá, ele dá erro 404.
- 👤 Revisão jurídica do texto e conferência da retenção no Google Analytics (o texto diz "até 14 meses").

## Como foi verificado

- `yarn typecheck`, `yarn lint` (só o aviso que já existia no `ChipSelector`) e `yarn test` passaram (394 testes).
- Num emulador temporário, com o log do Firebase ligado:
  - com a chave desligada, trocar de tela não enviou nada ("Event not sent since app measurement is disabled");
  - depois de fechar e reabrir, continuou desligada e sem eventos;
  - religar voltou a registrar as telas;
  - "Política de privacidade" abriu o navegador.
- Não conferido: o aviso para aparelho sem navegador.
