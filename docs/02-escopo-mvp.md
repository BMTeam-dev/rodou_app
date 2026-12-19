# 02. Escopo do MVP

## Objetivo do MVP

Responder a uma pergunta: **motoristas usam, com frequência, um app que mostra o lucro real deles?**

O MVP valida **uso e retenção**. Ele não tem objetivo de receita. [Sugestão]

## Hipóteses a validar

| # | Hipótese | Como medir |
|---|---|---|
| H1 | Motoristas querem saber o lucro real, não só o faturamento | Instalações e entrevistas |
| H2 | Aceitam registrar o turno manualmente em menos de 30 s | Turnos registrados por usuário ativo por semana |
| H3 | Continuam usando após a primeira semana | Retenção no 7º e no 30º dia |
| H4 | Têm interesse em recursos avançados (Pro) | Cliques em "Quero!" nos recursos "em breve" |

## Dentro do MVP

| # | Funcionalidade | Detalhes em |
|---|---|---|
| F1 | Configuração inicial (onboarding) | 03, seção F1 |
| F2 | Registro de turno (ao vivo e rápido) | 03, seção F2 |
| F3 | Registro de abastecimento | 03, seção F3 |
| F4 | Registro de despesas avulsas | 03, seção F4 |
| F5 | Tela "Hoje" com lucro do dia | 03, seção F5 |
| F6 | Histórico (semana e mês) e meta mensal | 03, seção F6 |
| F7 | Cards de interesse em recursos Pro e botão de feedback | 03, seção F7 |
| F8 | Configurações e backup local (exportar/importar) | 03, seção F8 |

## Fora do MVP (NÃO implementar)

| Item | Motivo |
|---|---|
| Login e conta de usuário | Atrito desnecessário; dados locais |
| Backup na nuvem e sincronização | Exige backend; previsto para o Pro |
| Assinatura, pagamentos e anúncios | Foco em validar uso |
| Leitura da tela de outros apps / avaliação de corridas | Política restritiva da Play Store |
| Integração com Uber, 99, iFood | Não há API pública |
| Leitura de prints por foto (OCR) | Complexidade; avaliar depois |
| Vários veículos | Baixa demanda inicial |
| Alertas de manutenção | Previsto para o Pro |
| Relatórios avançados e comparação entre plataformas | Previsto para o Pro |
| Exportação em PDF ou planilha | Previsto para o Pro |
| Notificações e lembretes | Avaliar após o MVP (ver `10-decisoes.md`) |
| Versão iOS | Público majoritariamente Android |

## Plataforma

- Android. [Sugestão]
- Funciona 100% offline, sem servidor. [Sugestão]
