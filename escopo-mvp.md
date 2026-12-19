# Rodou: escopo do MVP

> ⚠️ **Documento histórico (proposta inicial).** A fonte de verdade agora é a pasta `docs/`. Comece pelo `README.md`. Se houver conflito, vale o que está em `docs/`.

> App financeiro para motoristas e entregadores de aplicativo.
> Promessa: **"Quanto você realmente lucrou hoje?"**
> *(O nome "Rodou" é provisório. Antes de publicar, confira se ele está livre na Play Store e no INPI.)*

---

## 1. Objetivo do MVP

Lançar a **menor versão possível** que responda a uma pergunta:

> **Motoristas usam, todos os dias, um app que mostra o lucro real deles?**

O MVP **não** tem como objetivo gerar receita. O objetivo é **validar o uso e a retenção** e coletar feedback para definir depois o que vai para a versão Pro.

### Hipóteses a validar

| # | Hipótese | Como medir |
|---|---|---|
| H1 | Motoristas querem saber o lucro real, não só o faturamento | Instalações e conversas com usuários |
| H2 | Eles aceitam registrar o turno manualmente (menos de 30 s por registro) | Turnos registrados por usuário por semana |
| H3 | Eles continuam usando depois da primeira semana | Retenção no 7º e no 30º dia |
| H4 | Existe interesse em recursos avançados (relatórios, exportação) | Pedidos de recursos e cliques em "em breve" |

---

## 2. Público-alvo

- **Principal:** motoristas de Uber, 99 e inDrive que rodam com carro próprio ou alugado.
- **Secundário:** entregadores de moto (iFood, Rappi, Loggi).
- **Perfil:** usa Android, celular intermediário, pouco tempo e pouca paciência com formulários.

---

## 3. Funcionalidades do MVP (dentro do escopo)

### 3.1 Configuração inicial (onboarding)
Tela única, em menos de 1 minuto:
- Tipo de veículo: carro ou moto
- Combustível: gasolina, etanol, GNV ou flex
- Consumo médio (km/l), com um valor sugerido pelo tipo de veículo
- Preço atual do combustível (R$/l)
- **Opcional:** custo fixo mensal (aluguel do carro, parcela, seguro)
- **Opcional:** meta de lucro mensal

### 3.2 Registro de turno
- **Iniciar turno:** km inicial (pré-preenchido com o último km final) e horário registrado automaticamente
- **Encerrar turno:** km final e faturamento **por plataforma** (Uber, 99, inDrive, iFood, Outros, com campos rápidos)
- Opção de **registro rápido**: um turno já encerrado lançado de uma vez (data, horas, km rodados, faturamento)
- Editar e excluir turnos

### 3.3 Abastecimento
- Valor pago (R$), litros e km atual
- Atualiza automaticamente o preço do combustível usado nos cálculos

### 3.4 Despesas avulsas
- Valor, categoria e data
- Categorias: alimentação, lavagem, manutenção, pedágio, estacionamento, outros

### 3.5 Tela inicial: "Hoje"
- 💵 **Lucro líquido do dia** (em destaque)
- Faturamento bruto x custos
- ⏱️ Ganho por hora
- 🚗 Km rodados e custo por km
- Botão grande: **Iniciar/Encerrar turno**

### 3.6 Resumo da semana e do mês
- Lucro da semana atual e do mês atual
- Lista de dias com o lucro de cada um
- Progresso da meta mensal (barra), se ela foi definida
- Histórico: **todos os dados ficam salvos**. A limitação de 30 dias fica para a versão com Pro.

### 3.7 Feedback e validação
- Botão **"Sugerir melhoria"**, que abre o WhatsApp ou um formulário
- Card **"Em breve: relatórios, comparação entre plataformas, exportar PDF. Quer isso?"** com um botão "Quero!" (mede a hipótese H4)

### 3.8 Configurações
- Editar veículo, consumo, custo fixo e meta
- Exportar backup local (arquivo JSON) e importar backup
- Política de privacidade

---

## 4. Fora do escopo (NÃO fazer no MVP)

| Item | Por quê |
|---|---|
| Login e conta de usuário | Atrito desnecessário; tudo fica local |
| Backup na nuvem / sincronização | Exige backend; vai para o Pro |
| Assinatura, pagamentos e anúncios | O foco agora é validar o uso |
| Ler a tela de outros apps / avaliar corrida | Política restritiva da Play Store, alto risco |
| Integração com Uber, 99 ou iFood | Não há API pública |
| Ler prints por foto (OCR) | Complexo; avaliar depois |
| Vários veículos | Pouca demanda no início |
| Alertas de manutenção | Vai para o Pro |
| Relatórios avançados e gráficos | Vai para o Pro |
| Exportar PDF | Vai para o Pro |
| Versão para iOS | O público é majoritariamente Android |

---

## 5. Regras de cálculo

```
custo_combustivel_por_km = preco_litro / consumo_km_l
km_rodados               = km_final - km_inicial
custo_combustivel_turno  = km_rodados * custo_combustivel_por_km
custo_fixo_diario        = custo_fixo_mensal / dias_trabalhados_no_mes   (mínimo 1 dia)
faturamento_dia          = soma dos faturamentos dos turnos do dia
despesas_dia             = soma das despesas avulsas do dia

lucro_liquido_dia = faturamento_dia
                    - custo_combustivel_do_dia
                    - despesas_dia
                    - custo_fixo_diario

ganho_por_hora = lucro_liquido_dia / horas_trabalhadas_no_dia
custo_por_km   = (custo_combustivel + despesas + custo_fixo_diario) / km_rodados
```

**Observações:**
- O custo do combustível é **estimado pelo km rodado**, e não pelo abastecimento, para evitar distorção ("abasteci hoje, então o dia deu prejuízo").
- O consumo real pode ser recalculado pelo método do tanque cheio numa versão futura.
- Use `Decimal` ou centavos inteiros para dinheiro, **nunca `double`**.

---

## 6. Telas (mapa de navegação)

```
Onboarding (1x)
   └── Hoje (tela inicial)
         ├── Iniciar/Encerrar turno
         ├── + Abastecimento
         ├── + Despesa
         ├── Histórico (semana/mês → detalhe do dia → editar turno)
         └── Configurações (veículo, metas, backup, privacidade, feedback)
```

Navegação inferior com 3 abas: **Hoje | Histórico | Ajustes**.
Botão flutuante "+" para abastecimento e despesa.

---

## 7. Modelo de dados (local)

```
Veiculo        { id, tipo, combustivel, consumo_km_l, preco_litro,
                 custo_fixo_mensal?, meta_mensal? }

Turno          { id, data, inicio, fim?, km_inicial, km_final?, observacao? }

GanhoPlataforma{ id, turno_id, plataforma, valor_centavos }

Abastecimento  { id, data, valor_centavos, litros, km_atual }

Despesa        { id, data, categoria, valor_centavos, descricao? }
```

---

## 8. Stack técnica sugerida

| Camada | Opção recomendada | Alternativa |
|---|---|---|
| Framework | **Flutter** (abre caminho para iOS depois) | Kotlin + Jetpack Compose |
| Banco local | Drift (SQLite) | Isar / Hive |
| Estado | Riverpod | Bloc |
| Gráficos (simples) | fl_chart | — |
| Métricas de uso | Firebase Analytics | PostHog |
| Erros | Firebase Crashlytics | Sentry |

O app funciona **100% offline** e sem servidor.

### Eventos de analytics a registrar
`onboarding_concluido`, `turno_iniciado`, `turno_encerrado`, `registro_rapido`,
`abastecimento_registrado`, `despesa_registrada`, `meta_definida`,
`clicou_quero_recurso_pro`, `feedback_aberto`

---

## 9. Cronograma (dev solo, meio período)

| Semana | Entrega |
|---|---|
| **0** | Validação: conversar com 10–15 motoristas; ler avaliações dos concorrentes; ajustar este escopo |
| **1** | Setup do projeto, modelo de dados, onboarding |
| **2** | Registro de turno, abastecimento e despesas |
| **3** | Tela "Hoje" com os cálculos + testes unitários dos cálculos |
| **4** | Histórico, metas, backup local, configurações |
| **5** | Polimento visual, analytics, ícone, screenshots, política de privacidade |
| **6–7** | **Teste fechado na Play Store (12 testadores por 14 dias, obrigatório para conta pessoal nova)** |
| **8** | Lançamento em produção + divulgação |

---

## 10. Checklist da Play Store

- [ ] Conta de desenvolvedor (US$ 25, taxa única)
- [ ] 12+ testadores recrutados para o teste fechado (grupos de motoristas são ideais, e eles já dão feedback)
- [ ] Política de privacidade publicada (pode ser uma página simples no GitHub Pages ou no Notion)
- [ ] Formulário de Segurança de Dados (dados ficam no aparelho; analytics anônimo)
- [ ] Classificação de conteúdo
- [ ] Ícone, feature graphic e 4–6 screenshots com textos de benefício
- [ ] Descrição com palavras-chave: *controle de ganhos motorista, lucro uber, gastos 99, motorista de aplicativo*
- [ ] Categoria: **Finanças**

---

## 11. Métricas de sucesso (avaliar 30 dias após o lançamento)

| Métrica | Meta mínima | Ótimo |
|---|---|---|
| Instalações | 200 | 1.000+ |
| Retenção no 7º dia | 20% | 35%+ |
| Retenção no 30º dia | 10% | 20%+ |
| Turnos registrados por usuário ativo por semana | 3 | 5+ |
| Cliques em "Quero!" (recursos Pro) | 10% dos ativos | 25%+ |
| Nota na Play Store | 4,2 | 4,6+ |

### Decisão após 30 dias
- **Bateu as metas mínimas:** desenvolver a versão Pro (backup na nuvem, relatórios, exportação, alertas) e ativar a assinatura (R$ 7,90/mês ou R$ 49,90/ano, com 7 dias grátis).
- **Instalaram, mas não ficaram (retenção baixa):** o registro está trabalhoso demais. Simplificar o fluxo ou testar a leitura de prints (OCR).
- **Ninguém instalou:** problema de divulgação ou de nicho. Testar outro canal ou mudar o nicho (ex.: parcelas no cartão).

---

## 12. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| Registrar manualmente dá preguiça e o usuário abandona | Registro rápido, km pré-preenchido, lembrete opcional no fim do dia |
| Concorrentes já estabelecidos (ex.: StopClub) | Foco em simplicidade e lucro real; ler as reclamações deles |
| Público sensível a preço | Grátis generoso; plano anual barato |
| Cálculos errados destroem a confiança | Testes unitários em todas as fórmulas; mostrar "como calculamos" |
| Perda de dados ao trocar de celular | Backup local em arquivo no MVP; nuvem no Pro |
