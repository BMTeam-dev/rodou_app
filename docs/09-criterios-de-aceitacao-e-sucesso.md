# 09. Critérios de aceitação, sucesso e lançamento

## Critérios de aceitação por funcionalidade

### F1. Onboarding
- [x] Não é possível avançar sem preencher os campos obrigatórios com valores válidos.
- [x] Os campos opcionais podem ser pulados.
- [x] Após concluir, o onboarding não aparece de novo.

### F2. Turno
- [x] Não é possível iniciar um segundo turno com um já em andamento.
- [x] O km inicial vem pré-preenchido com o último km final.
- [x] Um km final menor que o inicial é bloqueado com mensagem.
- [x] O custo de combustível usa o preço e o consumo vigentes no encerramento, e não muda se a configuração mudar depois.
- [x] Um turno de mais de 16 h pede confirmação ao encerrar.
- [x] Um turno que cruza a meia-noite conta no dia do início.
- [x] O registro rápido salva sem horário de início e fim.

### F3. Abastecimento
- [x] Salvar atualiza o preço do combustível na configuração.
- [x] O valor do abastecimento não altera o lucro do dia.

### F4. Despesa
- [x] A despesa reduz o lucro do dia da sua data.

### F5. Hoje
- [x] Os valores batem com as fórmulas de F5 (validado por testes unitários).
- [x] Lucro negativo aparece em vermelho.
- [x] Divisões por zero aparecem como `—`.
- [x] O custo fixo diário só é descontado em dias com turno.

### F6. Histórico
- [x] O lucro da semana e do mês é igual à soma dos lucros diários.
- [x] Editar ou excluir um registro atualiza todos os totais afetados.
- [x] A barra da meta mostra o progresso e quanto falta.

### F7. Pro e feedback
- [x] "Quero!" registra o evento e mostra um agradecimento, sem tentar cobrar.

### F8. Backup
- [x] Exportar e importar no mesmo aparelho restaura os dados de forma idêntica.
- [x] Um arquivo inválido é rejeitado sem apagar os dados atuais.
- [x] A importação só substitui os dados após confirmação.

## Casos de teste obrigatórios dos cálculos

| Cenário | Entrada | Resultado esperado |
|---|---|---|
| Dia básico | Faturamento R$ 300; 200 km; R$ 6,00/l; 10 km/l; sem despesas; sem custo fixo | Combustível R$ 120; lucro R$ 180 |
| Com custo fixo | Mesmo dia + custo fixo R$ 2.600/mês, 26 dias | Custo fixo R$ 100; lucro R$ 80 |
| Com despesa | Dia básico + R$ 25 de alimentação | Lucro R$ 155 |
| Dia de prejuízo | Faturamento R$ 50; 200 km; R$ 6,00/l; 10 km/l | Lucro −R$ 70 (vermelho) |
| Dois turnos | Turno A R$ 150/100 km + turno B R$ 150/100 km | Igual ao dia básico |
| Abastecimento no dia | Dia básico + abastecimento de R$ 200 | Lucro R$ 180 (inalterado) |
| Snapshot | Turno salvo a R$ 6,00/l; preço muda para R$ 7,00/l | Custo do turno continua R$ 120 |
| Sem turno | Dia só com despesa de R$ 20 | Lucro −R$ 20; custo fixo não descontado |

## Métricas de sucesso do MVP (30 dias após o lançamento)

| Métrica | Mínimo | Ótimo |
|---|---|---|
| Instalações | 200 | 1.000+ |
| Retenção no 7º dia | 20% | 35%+ |
| Retenção no 30º dia | 10% | 20%+ |
| Turnos por usuário ativo por semana | 3 | 5+ |
| Usuários ativos que clicaram em "Quero!" | 10% | 25%+ |
| Nota na Play Store | 4,2 | 4,6+ |

### Decisão após 30 dias
- **Metas mínimas atingidas:** desenvolver a versão Pro (`08-futuro.md`).
- **Instalam, mas abandonam:** simplificar o registro ou testar OCR.
- **Poucas instalações:** revisar a divulgação ou o nicho.

## Plano de lançamento [Sugestão]

| Etapa | Entrega |
|---|---|
| Semana 0 | Entrevistar 10–15 motoristas; analisar concorrentes; revisar esta documentação |
| Semana 1 | Projeto, banco de dados, onboarding |
| Semana 2 | Turno, abastecimento, despesas |
| Semana 3 | Tela Hoje + testes dos cálculos |
| Semana 4 | Histórico, meta, backup, ajustes |
| Semana 5 | Polimento, analytics, ícone, screenshots, política de privacidade |
| Semanas 6–7 | Teste fechado na Play Store (exigência para conta pessoal nova: 12 testadores por 14 dias) |
| Semana 8 | Lançamento em produção e divulgação em grupos de motoristas |

### Entrevistas da semana 0: perguntas-guia
- Como você controla seus ganhos e gastos hoje?
- Você sabe quanto lucrou na semana passada, descontando os custos?
- Já usou algum app para isso? Por que parou?
- Qual foi a última vez que pagou por um app? Qual?
- O que faria você abrir um app desses todo dia?

### Checklist da Play Store
- [ ] Conta de desenvolvedor (US$ 25, taxa única)
- [ ] 12+ testadores para o teste fechado
- [ ] Política de privacidade publicada
- [ ] Formulário de Segurança de Dados preenchido de acordo com a decisão C5 (analytics anônimo e relatórios de erro)
- [ ] Classificação de conteúdo
- [ ] Ícone, feature graphic e 4–6 screenshots
- [ ] Descrição com palavras-chave (controle de ganhos motorista, lucro uber, gastos 99)
- [ ] Categoria: Finanças
