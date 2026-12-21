# Tarefa 32: Sugerir melhoria

**Concluída em 21/12/2026.** Código em:
- `src/features/feedback/` (`useFeedback`, `feedbackRules`);
- `src/configs/feedback.ts` (o endereço);
- o card em `src/features/settings/SettingsScreen.tsx`.

## Contexto

F7: um botão "Sugerir melhoria" em Ajustes, pelo canal do P5, com o evento
`feedback_aberto` (docs/07). O P5 foi resolvido nesta tarefa como **C16**.

## Decisões

| Decisão | Motivo |
|---|---|
| C16: o canal é o e-mail, para bmteamdev@gmail.com | Decidido em 21/12/2026: é mais profissional e impessoal do que WhatsApp, e não expõe um telefone |
| Card "Sugerir melhoria" em Ajustes, igual aos outros, depois de "Como calculamos", com o ícone de e-mail no lugar da seta | O ícone avisa que o toque sai do app em vez de abrir outra tela |
| Abre o app de e-mail por `mailto:` (`Linking.openURL`), com o assunto "Sugestão para o Rodou" | Não precisa de biblioteca nova |
| O corpo vem em branco para escrever. No fim leva só "Versão do app" e a versão do Android | Ajudam a entender a sugestão e não são dado pessoal nem valor do app. A pessoa vê tudo e pode apagar antes de enviar |
| Sem `canOpenURL`: chama o `openURL` direto e, se falhar, mostra o endereço num aviso para a pessoa escrever | No Android 11+, o `canOpenURL` responde "não" para `mailto` sem um `<queries>` no manifesto, mesmo com o Gmail instalado |
| O endereço fica só em `configs/feedback.ts` | Trocar o destino não mexe na tela |
| `feedback_aberto` sai a cada toque, sem parâmetros | É como está em docs/07, e o evento não entra em nenhuma métrica de sucesso de docs/09. Ao contrário do "Quero!", contar toques repetidos não distorce nada |

## Como foi verificado

- `feedbackRules.test.ts`: o corpo com e sem a versão do Android, e o `mailto` com assunto e corpo codificados.
- No emulador (Pixel 9 Pro, Android 17):
  - O card aparece em Ajustes.
  - O toque abre o Gmail, que parou na tela de boas-vindas porque o emulador não tem conta. Nada foi enviado.
  - O aviso de "sem app de e-mail" não foi visto na tela, porque o emulador tem o Gmail.
- `yarn typecheck`, `yarn lint` (só o aviso que já existia no `ChipSelector`) e
  `yarn test` passaram (353 testes).
