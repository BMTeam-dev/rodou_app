# Tarefa 36: Critérios de aceitação

**Concluída em 22/12/2026.** Código em:
- `src/__tests__/acceptance.test.ts` (novo);
- `src/services/database/backupFormat.ts` (validação do backup);
- `src/features/shift/useStartShift.ts` e `StartShiftScreen.tsx` (dica do km inicial).

## Contexto

Conferir cada critério de docs/09 (F1 a F8) no código, nos testes e na tela,
e corrigir o que faltasse. Todos estão atendidos, depois de duas correções.

## O que faltava

| Problema | Correção |
|---|---|
| **F8:** um backup com plataforma desconhecida ou repetida na configuração, ou com data que não existe (30 de fevereiro), era aceito e substituía os dados. O CHECK do banco só confere se a lista de plataformas não está vazia e o formato da data | `parseBackup` confere as plataformas, as datas e os horários, e recusa o arquivo antes do diálogo de confirmação |
| **F2:** no primeiro turno, ao digitar o km, a tela dizia "É o km em que você encerrou o último turno" | O texto só aparece enquanto o campo mostra mesmo o km do último turno |

## Decisões

| Decisão | Motivo |
|---|---|
| Teste de aceitação em `src/__tests__/`, fora de `services/` e `features/` | Ele liga regras de formulário, banco e cálculos, e `services/` não pode importar de `features/` |
| Só entram nele os critérios que dependem de mais de uma camada | As regras de cada camada já têm teste ao lado do código. O que faltava era provar que juntas dão o resultado certo: o caso "abastecimento no dia" nem gravava um abastecimento |
| Plataformas e datas conferidas em `parseBackup`, e não com CHECK novo no banco | O SQLite não altera um CHECK sem recriar a tabela, e o app só grava datas e plataformas já validadas. O arquivo é a única entrada de fora |
| `versao_schema` continua 1 | O formato não mudou, e todo backup exportado pelo app continua válido |

## Como foi verificado

Sem indicação, o critério foi conferido por teste e na tela.

| Critério | Observação |
|---|---|
| F1: obrigatórios, opcionais e não reaparecer | Na tela, passo a passo, com campos vazios e 40 dias planejados; o app foi fechado e reaberto |
| F2: segundo turno bloqueado | Só por teste (banco e índice único): com turno em andamento, Hoje não oferece "Iniciar turno" |
| F2: km pré-preenchido, km final menor, mais de 16 h, meia-noite, registro rápido | Turno das 14:00 às 02:00 contou inteiro no dia 21/12 |
| F2: snapshot de preço e consumo | Com o preço passando de R$ 6,00 para R$ 8,00, os custos já gravados não mudaram |
| F3: preço atualizado e lucro inalterado | R$ 200 em 25 l: preço R$ 8,00, lucro igual |
| F4: despesa reduz o lucro do dia | −R$ 170 para −R$ 195 |
| F5: fórmulas, vermelho, `—` e custo fixo | Dia sem turno só por teste |
| F6: soma dos dias, edição e exclusão, meta | Excluir a despesa mudou o dia, o mês e o que falta para a meta. Edição só por teste |
| F7: "Quero!" | Agradecimento e "Pedido" na tela. A chegada do evento ao Firebase fica para a tarefa 37 |
| F8: ida e volta, arquivo inválido, confirmação | Exportar, importar e exportar de novo só mudou `exportado_em`. O arquivo com plataforma "taxi" foi recusado |

- Emulador temporário com a configuração do Pixel 9 Pro e o APK de debug: o
  emulador de sempre estava sem espaço para instalar.
- `yarn typecheck`, `yarn lint` (só o aviso que já existia no `ChipSelector`) e
  `yarn test` passaram (371 testes).
