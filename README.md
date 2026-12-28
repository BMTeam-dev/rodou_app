# Rodou: documentação do projeto

App Android para motoristas e entregadores de aplicativo descobrirem o **lucro real** do dia, descontando combustível, despesas e custos fixos.

> Nome provisório. Status: **desenvolvimento iniciado** (estrutura do app em `src/`; como rodar e como organizar o código: `CLAUDE.md`).

## Como usar esta documentação

A pasta `docs/` é a **fonte de verdade** do projeto. Desenvolvedores e agentes de IA devem seguir estes arquivos, e não conversas anteriores.

O arquivo `escopo-mvp.md` na raiz é a **proposta inicial** e fica só como histórico. Se houver conflito, vale o que está em `docs/`.

O andamento do desenvolvimento fica em [`TASKS.md`](TASKS.md).

## Legenda de status

Cada decisão relevante é marcada com um destes status:

- **[Confirmado]**: aprovado pelo responsável do produto. Pode ser implementado.
- **[Sugestão]**: proposta ainda não aprovada. Implementar só depois da confirmação.
- **[Pendente]**: decisão em aberto. Não implementar; ver `docs/10-decisoes.md`.

## Índice

| Arquivo | Conteúdo |
|---|---|
| [01-visao-geral.md](docs/01-visao-geral.md) | Finalidade, problema, público, pilares |
| [02-escopo-mvp.md](docs/02-escopo-mvp.md) | O que entra e o que não entra no MVP, hipóteses |
| [03-funcionalidades-e-regras.md](docs/03-funcionalidades-e-regras.md) | Funcionalidades, regras de negócio e cálculos |
| [04-fluxos.md](docs/04-fluxos.md) | Fluxos principais passo a passo |
| [05-telas-e-componentes.md](docs/05-telas-e-componentes.md) | Telas, navegação e componentes |
| [06-dados-e-entidades.md](docs/06-dados-e-entidades.md) | Entidades, campos e validações |
| [07-arquitetura-tecnica.md](docs/07-arquitetura-tecnica.md) | Requisitos técnicos e arquitetura proposta |
| [08-futuro.md](docs/08-futuro.md) | Versão Pro e itens fora do MVP |
| [09-criterios-de-aceitacao-e-sucesso.md](docs/09-criterios-de-aceitacao-e-sucesso.md) | Critérios de aceitação, métricas e lançamento |
| [10-decisoes.md](docs/10-decisoes.md) | Registro de decisões confirmadas, sugestões e pendências |
| [11-eventos-analytics.md](docs/11-eventos-analytics.md) | Eventos de analytics: valores, fluxos e o que sai do aparelho |
| [12-checklist-ios.md](docs/12-checklist-ios.md) | Fora do MVP: o que falta para o app rodar no iOS |

## Ordem de leitura recomendada

1. Visão geral → 2. Escopo do MVP → 3. Funcionalidades e regras → 10. Decisões.
Os demais arquivos são consultados durante a implementação.
