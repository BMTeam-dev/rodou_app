# Tarefa 49: Revisão de segurança e de padrão

**Concluída em 28/12/2026.** Mexe em quase todas as pastas; os pontos novos são
`services/database/serializeConnection.ts`, `shared/messages.ts` e
`android/app/src/main/res/xml/data_extraction_rules.xml`.

## Contexto

Revisão do código inteiro atrás de vulnerabilidades e de desvios do
`CLAUDE.md`, antes do build de release (tarefa 40). As decisões de produto são
C24 a C27.

## Decisões

| Decisão | Motivo |
|---|---|
| O backup recusa números acima de R$ 1 bilhão em centavos (`MAX_BACKUP_NUMBER`), um teto só para todas as colunas | Um valor gigante estourava `divideRounded`, e o dia nunca mais abria, nem para excluir o registro. O teto fica acima do que os campos deixam digitar em uso real |
| O backup confere se dia, duração e km rodados de um turno ao vivo batem com início e fim. O custo de combustível **não** é conferido | O repositório deriva os três, então num arquivo de verdade eles sempre batem. O custo depende da fórmula: se ela mudar, os backups antigos seriam recusados |
| Limite de 20 MB na importação, conferido antes e depois da cópia | O arquivo é lido inteiro na memória. O tamanho informado pelo seletor pode vir vazio |
| A cópia importada é apagada logo após a leitura; a exportada, ao abrir o app ou exportar de novo, depois de 1 hora | O app de destino pode ainda estar lendo o arquivo quando o seletor fecha |
| Só erro de restrição do SQLite vira "arquivo corrompido" | Falta de espaço também virava, e a pessoa podia jogar fora um backup bom |
| Fila única para o banco (`serializeConnection`) | A op-sqlite só enfileira transações: um `execute` avulso caía dentro da transação de outra tela e sumia no ROLLBACK |
| Campo numérico opcional distingue vazio de inválido (`NumberInput`, `onInvalid`) | "8,5" horas contava como zero. O tipo `'invalid'` obriga cada formulário a tratar o caso, o que `NaN` não faria |
| Apagar um campo de dinheiro até zerar o deixa vazio | A meta não podia ser removida |
| Na edição de turno, horário não alterado é gravado como estava; alterado, usa o fuso do registro | Os segundos se perdiam, e em outro fuso o turno mudava de dia (RG3) |
| Sem tratador global de erros próprio; `index.js` importa o Crashlytics antes do App | O React Native Firebase já instala um, e cada erro era registrado duas vezes |
| Release sem `keystore.properties` falha (muda a tarefa 39) | Saía assinado com a chave de debug, que é pública, sem aviso |
| R8 e `shrinkResources` ligados no release | App menor e mais difícil de descompilar |
| `taskAffinity` vazio na `MainActivity` | Até o Android 10, outro app podia pôr a tela dele no lugar da nossa |

## Pendente

- 👤 Conferir se a política de privacidade cobre o `app_exception` (`docs/11`).
- 👤 Testar o release assinado num aparelho de verdade (tarefa 40).

## Como foi verificado

- `yarn typecheck`, `yarn lint` (sem avisos) e `yarn test` (437 testes, 33 novos).
- APK de release com R8, num emulador temporário (Pixel 9 Pro) e **sem rede**:
  - abriu em 1,5 s, sem erro no log;
  - "Restaurar backup" recusou um arquivo de 21 MB e um com valor gigante, e restaurou um válido;
  - o abastecimento de GNV apareceu em m³ no Detalhe do dia;
  - a meta pôde ser apagada, e "8.5" horas foi recusado;
  - "Exportar backup" abriu o compartilhamento;
  - com as estatísticas desligadas, "Quero!" avisou que o pedido não foi enviado.
- APK final sem permissão de armazenamento.
- Sem `keystore.properties` (numa cópia do projeto), o release falha com a mensagem certa; com `-PallowDebugSigning`, passa da trava.
- Não conferido no aparelho: a transferência para outro celular, a troca de fuso, a virada de semana no Histórico, o relógio atrasado e a chegada de erros ao Crashlytics.
