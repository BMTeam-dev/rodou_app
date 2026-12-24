# 05. Telas e componentes

## Navegação

```
Boas-vindas (1º uso) ─┬─ Onboarding ──► Hoje
                      └─ Restaurar backup ──► Hoje

Barra inferior: [ Hoje ] [ Histórico ] [ Ajustes ]
Botão flutuante "+" (em Hoje e Histórico): Turno já encerrado | Abastecimento | Despesa
```

## Telas

| # | Tela | Conteúdo principal | Funcionalidade |
|---|---|---|---|
| T1 | Boas-vindas | Promessa, botões "Começar" e "Restaurar backup" | F1, F8 |
| T2 | Onboarding | Passos curtos, um tema por passo, barra de progresso | F1 |
| T3 | Hoje | Card de lucro (com os links "Ver registros do dia", que abre T10 com o dia de hoje, e "Como calculamos"), indicadores, estado do turno, botão iniciar/encerrar | F5, F2 |
| T4 | Iniciar turno | Campo de km inicial e preço do combustível no dia | F2.1 |
| T5 | Encerrar turno | Campo de km final + um campo de valor por plataforma | F2.1 |
| T6 | Turno já encerrado | Data, duração, km e valores por plataforma | F2.2 |
| T7 | Abastecimento | Valor, quantidade, km (opcional), data | F3 |
| T8 | Despesa | Valor, categoria, descrição, data | F4 |
| T9 | Histórico | Abas Semana/Mês, seletor de período, resumo, lista de dias, meta | F6 |
| T10 | Detalhe do dia | Indicadores do dia, lista de turnos, despesas e abastecimentos editáveis (abastecimentos fora do lucro, C11). Aberto por T9 e T3. Sem "+"; excluir só pela tela de edição | F6 |
| T11 | Ajustes | Seções Veículo e combustível, Plataformas e Custo fixo e meta (cada uma abre a própria edição), card "Em breve", backup, feedback, privacidade, "Como calculamos" e versão | F8, F7 |
| T12 | Como calculamos | Explicação das fórmulas em linguagem simples | F5 |

## Componentes reutilizáveis

- **CardLucro:** valor grande; verde se positivo, vermelho se negativo.
- **Indicador:** rótulo + valor (ganho/hora, duração, km, custo/km, faturamento, custos). Ganho/hora em verde ou vermelho, como o lucro (C21).
- **CampoDinheiro:** teclado numérico, máscara `R$ 0,00`, retorna centavos.
- **CampoNumero:** teclado numérico para km, litros e consumo.
- **SeletorCategoria:** chips com ícone por categoria de despesa.
- **BarraMeta:** progresso da meta mensal + texto "faltam R$ X".
- **ItemDia:** data, lucro e horas, para listas do histórico.
- **CardEmBreve:** recurso Pro + botão "Quero!" (F7).
- **EstadoVazio:** ilustração simples + ação principal.
- **DialogoConfirmacao:** para exclusões e importação de backup.

## Diretrizes de interface

- Botões e campos grandes (uso rápido, às vezes com o carro parado no trânsito).
- No máximo uma ação principal por tela.
- Textos curtos na linguagem do motorista ("Quanto você fez na Uber?").
- Suporte a tema escuro. [Sugestão]
