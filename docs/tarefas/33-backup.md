# Tarefa 33: Backup

**Concluída em 21/12/2026.** Código em:
- `src/services/database/`: `backupFormat.ts` (formato e validação, funções puras) e `backupRepository.ts` (lê o banco e troca tudo numa transação).
- `src/services/backup/backup.service.ts`: grava, compartilha, escolhe e lê o arquivo.
- `src/features/backup/`: `useBackup` e `backupRules`.
- A seção "Backup" em Ajustes e o "Restaurar backup" nas Boas-vindas.

## Contexto

F8 e fluxo 7 (docs/04): exportar todos os dados num JSON pelo seletor de
compartilhamento e importar substituindo tudo, só depois de confirmar. O
teste de ida e volta é obrigatório (docs/09).

## Decisões

| Decisão | Motivo |
|---|---|
| Três bibliotecas: `react-native-share` (compartilhar o arquivo), `@react-native-documents/picker` (escolher o arquivo) e `@dr.pogodin/react-native-fs` (gravar e ler), com versão exata | Decidido em 21/12/2026. Já resolvem os detalhes do Android para dar a outro app acesso ao arquivo e para o seletor de arquivos do sistema. As três são TurboModules (New Architecture) |
| `@dr.pogodin/react-native-fs` fica na **2.40.4**, não na 2.41.0 | A 2.41.0 usa `ArrayBuffer` na especificação do módulo, e o gerador de código do RN 0.87 só aceita isso em módulo C++: a build do Android falha. A 2.40.4 não usa. Atualize só quando a build passar |
| As chaves do arquivo são os nomes das colunas do banco. `plataformas` vira uma lista de verdade, e os ganhos vão dentro de cada turno | É o formato de docs/06, sem tradução. Fica legível para quem abrir o arquivo |
| `versao_schema` é a versão do **formato** do backup (1), não o número da última migração | Uma migração que não muda o que vai no arquivo não deve invalidar backups antigos. Ao mudar o formato, a versão anterior é convertida em `parseBackup` |
| Validação em duas camadas: `parseBackup` confere a forma (campo presente e tipo) e, desde a tarefa 36, datas e plataformas, antes de tocar no banco; os CHECK do próprio banco conferem os valores (enum, faixa, km final ≥ inicial) | As regras de valor já estão no esquema, e repeti-las em JS criaria duas fontes para divergir. As mensagens ficam em português, e o erro cru do SQLite nunca aparece |
| A importação apaga e grava tudo numa transação só | Se qualquer linha for recusada, nada muda (docs/09: arquivo inválido não apaga os dados). Um teste confere que o banco continua igual depois de cada arquivo ruim |
| Exporta os ganhos na ordem de gravação (`rowid`), não em ordem alfabética | O app mostra os ganhos nessa ordem (`shiftRepository`). Em ordem alfabética, a importação mudaria a ordem das plataformas na tela |
| Antes de substituir, mostra o resumo do arquivo ("Backup de 21/12/2026: 3 turnos, 1 abastecimento e 2 despesas.") e pede confirmação ("Substituir", em vermelho) | A pessoa precisa saber o que vai entrar no lugar dos dados dela (docs/09: só substitui depois de confirmar) |
| O seletor aceita qualquer tipo de arquivo; o conteúdo é que decide | Recebido pelo WhatsApp ou pelo Drive, o JSON às vezes chega como `application/octet-stream` e ficaria escondido com um filtro por tipo |
| O arquivo é gravado no cache do app (`rodou-backup-AAAA-MM-DD.json`) | É privado e não precisa de permissão de armazenamento. O seletor de compartilhamento lê de lá |
| Aviso em Ajustes: "O arquivo tem seus ganhos e gastos. Guarde em lugar seguro." | O backup sai do aparelho pelas mãos da pessoa e leva todos os valores |
| Um backup sem configuração é recusado na importação | Deixaria o app sem consumo nem preço para calcular. Ele só sai de um aparelho antes do onboarding, quando não há o que exportar |
| Depois de importar, `onboardingCompleted` fica verdadeiro. Nas Boas-vindas, o app troca para as abas e abre em Hoje | É o fluxo 7: celular novo, sem onboarding. O backup já traz a configuração |
| A flag do "Quero!" (`proFeaturesWanted`, Redux) não vai no backup | É preferência de app, não dado do produto (tarefa 31) |
| Eventos `backup_exportado` (depois de abrir o seletor de compartilhamento) e `backup_importado` (depois de gravar), sem parâmetros | É como está em docs/07. O Android não informa se o arquivo chegou a ser compartilhado |

## Como foi verificado

- `services/database/__tests__/backup.test.ts`:
  - **ida e volta**: exportar, importar num banco vazio e exportar de novo dá o mesmo texto, e o app lê os mesmos turnos e a mesma configuração;
  - a importação substitui o que havia;
  - backup sem configuração;
  - o formato de docs/06;
  - arquivo que não é JSON, não é do Rodou, de versão mais nova ou antiga, com campo faltando ou do tipo errado;
  - valores que o banco recusa (categoria desconhecida, km final menor, plataformas vazias, id repetido), cada um com o banco intacto depois.
- `features/backup/__tests__/backupRules.test.ts`: o resumo, no singular e no plural, e a recusa sem configuração.
- No emulador (Pixel 9 Pro, Android 17), com o APK novo:
  - **Exportar** abriu o seletor de compartilhamento com `rodou-backup-2026-12-21.json` (1 turno, plataforma 99, meta de R$ 800,00), no formato de docs/06. O arquivo não foi enviado para nenhum app.
  - **Importar** o mesmo arquivo pela pasta Downloads mostrou "Backup de 21/12/2026: 1 turno, 0 abastecimentos e 0 despesas." Depois de "Substituir", apareceu "Backup restaurado.", e Hoje continuou em −R$ 74,44.
  - Um JSON de outro app foi recusado com "Este arquivo não é um backup do Rodou.", com o banco intacto.
  - **Boas-vindas** (pelo "Refazer onboarding" de debug): "Restaurar backup" restaurou o arquivo e abriu direto em Hoje.
  - Os arquivos de teste foram apagados de Downloads.
- A instalação do APK novo exigiu desinstalar o app (falta de espaço no emulador). O banco e o MMKV foram copiados antes e devolvidos depois por `run-as`, com as permissões originais.
- `yarn typecheck`, `yarn lint` (só o aviso que já existia no `ChipSelector`) e
  `yarn test` passaram (363 testes).
