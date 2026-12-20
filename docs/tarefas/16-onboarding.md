# Tarefa 16: Onboarding

**Concluída em 20/12/2026.** Código em `src/features/onboarding/`.

## Contexto

A tela T2 / F1 (`docs/03` e `05`): a configuração que os cálculos precisam
(consumo, preço, custo fixo), em passos curtos com barra de progresso,
seguindo o fluxo 1 de `docs/04`.

## Decisões de produto (`docs/10`)

- **C8 (resolve P7):** carro e moto desde o MVP. O primeiro passo pergunta o
  tipo de veículo.
- **C9 (rejeita S7):** o consumo não vem pré-preenchido; o motorista informa o
  próprio.

## Decisões técnicas

| Decisão | Motivo |
|---|---|
| 6 passos: veículo → combustível e consumo → preço → plataformas → custo fixo e dias planejados → meta | Ordem do fluxo 1 (`docs/04`), que já junta combustível e consumo. Custo fixo e dias planejados no mesmo passo porque os dias só servem para ratear o custo fixo (C7) |
| "Pular" só em custo fixo e meta | São os opcionais de F1. Pular apaga o que foi digitado naquele passo, para não salvar um valor que a pessoa decidiu pular |
| Dias planejados em branco = `null` no banco, com o texto "Se deixar em branco, contamos 26 dias" | C7: o cálculo usa 26; o banco guarda que a pessoa não informou (`docs/tarefas/13`) |
| Custo fixo em branco ou pulado = 0 | `docs/06`: padrão 0, ≥ 0 |
| Meta zero não é aceita; em branco ou pulada = sem meta | F1: meta > 0 e opcional |
| Erros só aparecem ao tocar em "Continuar" e somem ao mexer no campo | Um campo vermelho antes de a pessoa digitar só atrapalha. "Continuar" fica sempre ativo, para a pessoa saber o que falta em vez de ver um botão apagado sem explicação |
| Validação e montagem da configuração em `onboardingRules.ts` (funções puras com teste); estado em `useOnboarding.ts`; a tela só desenha | Padrão do `CLAUDE.md` para lógica de tela |
| Veículo e combustível como lista de opções grandes (`RadioButton.Item`); plataformas como lista de caixas (`Checkbox.Item`) | Linhas de 56 px, fáceis de tocar (`docs/05`). O `ChipSelector` (tarefa 11) é de escolha única e com chips pequenos, pensado para categorias de despesa |
| Plataformas salvas na ordem da lista (Uber, 99, inDrive...), não na ordem dos toques | É a ordem dos campos de valor ao encerrar o turno (T5), sempre a mesma |
| "Outros" aparece como "Outras" | Concorda com "plataformas"; o valor gravado continua `outros` (`docs/06`) |
| Unidade conforme o combustível: km/m³ e "Preço do m³" no GNV, km/l e "Preço do litro" nos outros | F1 |
| Campo de preço já abre focado; os demais não | No passo de preço o campo é a única coisa a fazer. Nos passos com opções, o teclado cobriria as opções |
| "Voltar" (do cabeçalho ou do Android) volta um passo, mantendo o que foi digitado; só sai para as Boas-vindas no primeiro passo | `usePreventRemove` do React Navigation. Sair do onboarding por engano no passo 5 faria perder tudo |
| Ao concluir: grava a configuração no banco (com `onboarding_concluido = 1`), **depois** marca `onboardingCompleted` no Redux, e só então registra os eventos | Gravar antes (TASKS) evita cair na tela Hoje sem configuração. O Redux continua decidindo a navegação, porque é lido na hora ao abrir o app, sem esperar o banco. Os eventos vêm por último, para que um erro de analytics não apareça como "não foi possível salvar" |
| Eventos: `onboarding_concluido` com `vehicle_type`, `has_fixed_cost` e `has_goal`; `meta_definida` se houver meta | `docs/07` e TASKS. Só flags, sem valores (regra de analytics) |
| Falha ao salvar: mensagem "Não foi possível salvar. Tente de novo.", o erro vai para o Crashlytics e a pessoa continua no último passo | Nada é perdido; tocar em "Concluir" de novo tenta outra vez |

## Fora do escopo

- Editar a configuração depois: Ajustes (tarefa 30). `onboardingOptions.ts`
  já tem os rótulos para reaproveitar lá.
- Se o Redux disser "concluído" e o banco não tiver configuração (ex: dados
  do banco apagados à parte), o app abre as abas sem configuração. Hoje isso
  só acontece mexendo nos arquivos do app; a tela Hoje (tarefa 26) deve
  tratar configuração ausente.
- Medir o "menos de 1 minuto": tarefa 17, no aparelho.

## Como foi verificado

- `__tests__/onboardingRules.test.ts` (19 testes): ordem dos passos, o que
  pode ser pulado, validação de cada passo (vazio, zero, dias 0/1/31/32,
  mensagem em m³ no GNV), pular, montagem da configuração com e sem
  opcionais, ordem das plataformas.
- No emulador (Pixel 9 Pro, Android 17), com os dados do app limpos: os 6
  passos com moto, GNV, 13,5 km/m³, R$ 4,99, Uber e iFood, R$ 1.500,00, 22
  dias e meta de R$ 4.000,00. Conferido: erro ao continuar sem escolher;
  km/m³ e "Preço do m³" no GNV; "voltar" mantém o consumo digitado; erro
  com 40 dias; ao concluir, abre a tela Hoje. A linha gravada no banco tinha
  exatamente esses valores (`moto|gnv|135|499|["uber","ifood"]|150000|22|400000|1`).
  Depois de fechar e abrir o app, o onboarding não reaparece.
- Não conferido: os eventos no DebugView do Analytics (pendência da tarefa
  6) e o caminho do "Pular" no aparelho (coberto pelos testes).
- `yarn typecheck`, `yarn lint` e `yarn test` passaram.
