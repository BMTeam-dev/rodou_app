# Rodou: Tarefas do MVP

Checklist do MVP, derivado de `docs/` (escopo em `02`, regras em `03`, telas
em `05`, dados em `06`, critérios e cronograma em `09`). Marque `[x]` ao
concluir e anote a data.

**Responsável:** 👤 você (exige sua conta, aparelho ou decisão) · 🤖 Claude

**Estimativa total:** ~8 semanas (cronograma de `docs/09`), sendo 5 de
desenvolvimento e 2 de teste fechado obrigatório na Play Store.

Antes de implementar uma tarefa marcada com **[Sugestão]** ou que dependa de
uma decisão **P**, confirme a decisão em `docs/10-decisoes.md`.

---

## ✅ Já concluído

- [x] Documentação do produto em `docs/` (17/12/2026)
- [x] Stack definida: React Native + Firebase Analytics/Crashlytics (C4 e C5, 19/12/2026)
- [x] Estrutura inicial do app com o padrão do player-2: navegação (Boas-vindas → Onboarding → abas Hoje, Histórico, Ajustes), Redux com MMKV, analytics com os eventos de `docs/07`, Crashlytics, splash e `shared/money.ts` com testes (19/12/2026)
- [x] Repositório `BMTeam-dev/rodou_app` com o commit inicial (19/12/2026)

---

## Semana 0: Validação e decisões (antes de codar as funcionalidades)

- [ ] **1.** 👤 Entrevistar 10–15 motoristas e entregadores com as perguntas-guia de `docs/09`
- [ ] **2.** 👤 Analisar concorrentes (StopClub e outros): recursos, preços e reclamações nas avaliações
- [ ] **3.** 👤 Revisar `docs/` com o que saiu das entrevistas e aprovar (ou não) as sugestões S1–S8
- [ ] **4.** 👤 Decidir as pendências que bloqueiam o MVP (`docs/10`):
  - [x] **P7:** entregadores de moto desde o início? Sim, carro e moto (C8, 20/12/2026)
  - [x] **P5:** canal do "Sugerir melhoria": e-mail, bmteamdev@gmail.com (C16, 21/12/2026; endereço em `src/configs/feedback.ts`)
  - [ ] **P8:** lembrete diário entra no MVP? (hoje `docs/02` deixa fora)
  - [ ] **P3:** nome definitivo (conferir Play Store e INPI). Se mudar, trocar `com.bmteam.rodou` **antes** do primeiro envio à loja
- [ ] **5.** 👤 Mudar o repositório `BMTeam-dev/rodou_app` para privado

---

## Bloco 0: Fundação (semana 1)

- [x] **6.** 👤 Criar o projeto no Firebase (`rodou-app`) e registrar o app Android `com.bmteam.rodou` (20/12/2026)
  - [x] Baixar o `google-services.json` para `android/app/` (sem ele o build falha) (20/12/2026)
  - [ ] Ativar Analytics e Crashlytics no console
  - [ ] 👤 Rodar o app num aparelho ou emulador e conferir no DebugView do Analytics que `app_opened` e `screen_view` chegam
- [x] **7.** 🤖 Escolher a biblioteca de SQLite para RN 0.87 (New Architecture), registrar a decisão em `docs/10` e atualizar `docs/07`: `op-sqlite` (C6, 20/12/2026)
- [x] **8.** 🤖 Criar a camada de banco local em `src/services/database/` (20/12/2026, decisões em `docs/tarefas/08-banco-local.md`)
  - [x] Migrações versionadas (`PRAGMA user_version` + migração 1)
  - [x] Tabelas de `docs/06`: `configuracao`, `turno`, `ganho_plataforma` (cascata), `abastecimento`, `despesa`
  - [x] Restrições: no máximo um turno em andamento; um ganho por par (turno, plataforma)
  - [x] Geração de `uuid` e datas ISO 8601 no fuso local
- [x] **9.** 🤖 Repositórios (services) por entidade, com as telas sem acesso direto ao banco (20/12/2026, decisões em `docs/tarefas/09-repositorios.md`)
- [x] **10.** 🤖 Funções de data em `shared/`: "dia" do registro pela data local do início (RG3), semana segunda–domingo e mês civil (F6) (20/12/2026, decisões em `docs/tarefas/10-funcoes-de-data.md`)
- [x] **11.** 🤖 Componentes base em `shared/components/` (`docs/05`) (20/12/2026, decisões em `docs/tarefas/11-componentes-base.md`):
  - [x] `CampoDinheiro` (máscara `R$ 0,00`, retorna centavos; usa `shared/money.ts`)
  - [x] `CampoNumero` (km, litros, consumo)
  - [x] `Indicador`, `CardLucro` (verde/vermelho), `SeletorCategoria`, `DialogoConfirmacao`
- [ ] **12.** 👤 Decidir sobre o **[Sugestão]** de tema escuro e o mínimo Android 8.0 (API 26; hoje o projeto usa API 24)

---

## Bloco 1: Cálculos (semanas 1–3, antes das telas que os usam)

- [x] **13.** 🤖 Criar `src/domain/calculations/` com as fórmulas como funções puras, em centavos, com arredondamento meio para cima (`docs/06`) (20/12/2026, decisões em `docs/tarefas/13-calculos.md`)
  - [x] F2.3: custo de combustível do turno a partir do snapshot de preço e consumo
  - [x] F5: faturamento, combustível, despesas, custo fixo diário, lucro líquido, horas, ganho por hora, km, custo por km
  - [x] Custo fixo diário só em dias com ao menos 1 turno, rateado pelos dias planejados (S4 aprovada como C7, 20/12/2026)
  - [x] Divisão por zero devolve "sem valor", exibido como `—` (RG4)
  - [x] F6: totais do período = soma dos dias; progresso da meta e quanto falta
- [x] **14.** 🤖 Testes unitários com **todos** os casos obrigatórios de `docs/09` (dia básico, custo fixo, despesa, prejuízo, dois turnos, abastecimento no dia, snapshot, dia sem turno) (20/12/2026, em `domain/calculations/__tests__/requiredCases.test.ts`)

---

## Bloco 2: Onboarding (semana 1)

- [x] **15.** 🤖 Boas-vindas (T1): "Começar" e "Restaurar backup" (o restaurar é ativado na tarefa 33) (20/12/2026, decisões em `docs/tarefas/15-boas-vindas.md`)
- [x] **16.** 🤖 Onboarding (T2 / F1) em passos curtos com barra de progresso (20/12/2026, decisões em `docs/tarefas/16-onboarding.md`)
  - [x] Veículo (carro/moto) → combustível → consumo (sem pré-preenchimento, C9; km/m³ para GNV) → preço → plataformas (mín. 1)
  - [x] Opcionais com "Pular": custo fixo, dias planejados (1–31, padrão 26), meta mensal
  - [x] Validação: não avança sem os obrigatórios válidos
  - [x] Salvar a configuração no banco **antes** de marcar `onboardingCompleted`
  - [x] Eventos `onboarding_concluido` e, se definir meta, `meta_definida`
- [ ] **17.** 👤 Testar no aparelho: o onboarding leva menos de 1 minuto e não reaparece depois de concluído

---

## Bloco 3: Registros (semana 2)

- [x] **18.** 🤖 Botão flutuante "+" em Hoje e Histórico: Turno já encerrado | Abastecimento | Despesa (20/12/2026, decisões em `docs/tarefas/18-botao-adicionar.md`)
- [x] **19.** 🤖 Iniciar turno (T4 / F2.1) (20/12/2026, decisões em `docs/tarefas/19-iniciar-turno.md`)
  - [x] km inicial pré-preenchido com o último km final; hora de início automática
  - [x] Bloquear um segundo turno com um já em andamento
  - [x] Evento `turno_iniciado`
- [x] **20.** 🤖 Encerrar turno (T5 / F2.1) (20/12/2026, decisões em `docs/tarefas/20-encerrar-turno.md`)
  - [x] km final (bloquear se menor que o inicial) e um campo de valor por plataforma configurada (≥ 0; total zero é permitido)
  - [x] Mais de 16 h: pedir confirmação ("esqueceu de encerrar?") e permitir ajustar a hora de fim
  - [x] Gravar snapshot de preço e consumo e o custo de combustível (F2.3)
  - [x] Evento `turno_encerrado`
- [x] **21.** 🤖 Turno já encerrado (T6 / F2.2): data, duração > 0, km ≥ 0 e valores por plataforma; evento `registro_rapido` (20/12/2026, decisões em `docs/tarefas/21-turno-ja-encerrado.md`)
- [x] **22.** 🤖 Abastecimento (T7 / F3) (20/12/2026, decisões em `docs/tarefas/22-abastecimento.md`)
  - [x] Valor, quantidade, km opcional e data; atualiza o preço do combustível (não entra no lucro: S6 aprovada como C10, 20/12/2026)
  - [x] Mensagem "Preço do combustível atualizado para R$ X,XX"; evento `abastecimento_registrado`
- [x] **23.** 🤖 Despesa (T8 / F4): valor > 0, categoria, descrição até 100 caracteres, data padrão hoje; evento `despesa_registrada` (21/12/2026, decisões em `docs/tarefas/23-despesa.md`)
- [x] **24.** 🤖 Editar e excluir turnos, abastecimentos e despesas, com confirmação na exclusão (RG5). Editar o km recalcula o custo com o snapshot do próprio turno (21/12/2026, decisões em `docs/tarefas/24-editar-excluir.md`; editar abastecimento não muda o preço, C12)
- [ ] **25.** 👤 Cronometrar no aparelho: registrar um turno leva menos de 30 s (pilar 1 e hipótese H2)

---

## Bloco 4: Tela Hoje (semana 3)

- [x] **26.** 🤖 Hoje (T3 / F5) (21/12/2026, decisões em `docs/tarefas/26-hoje.md`; S9 aprovada como C13)
  - [x] `CardLucro` com o lucro líquido em destaque (vermelho se negativo)
  - [x] Indicadores: faturamento, total de custos, ganho por hora, km, custo por km
  - [x] Estado do turno: "Turno em andamento desde HH:MM" e botão iniciar/encerrar (com "Corrigir")
  - [x] Estado vazio sem turno, com botão "Iniciar turno"
  - [x] Atualiza ao voltar de qualquer registro
- [x] **27.** 🤖 "Como calculamos" (T12): fórmulas em linguagem simples, aberta por Hoje e por Ajustes (21/12/2026, decisões em `docs/tarefas/27-como-calculamos.md`)

---

## Bloco 5: Histórico, meta, Pro e ajustes (semana 4)

- [x] **28.** 🤖 Histórico (T9 / F6) (21/12/2026, decisões em `docs/tarefas/28-historico.md`; S10 aprovada como C14)
  - [x] Abas Semana e Mês, com navegação para períodos anteriores
  - [x] Resumo do período: lucro, faturamento, custos, horas, km e ganho médio por hora
  - [x] Lista de dias (`ItemDia`) e `BarraMeta` no mês, se houver meta
- [x] **29.** 🤖 Detalhe do dia (T10): indicadores do dia e lista de turnos, despesas e abastecimentos (C11) que abrem as telas de edição da tarefa 24 (`shiftEditRoute`); totais atualizam após editar ou excluir. Aberto ao tocar num `DayItem` do Histórico (tarefa 28) (21/12/2026, decisões em `docs/tarefas/29-detalhe-do-dia.md`; C15)
- [x] **30.** 🤖 Ajustes (T11 / F8): editar veículo, combustível, consumo, preço, plataformas, custo fixo, dias planejados e meta; mostrar a versão do app; manter o link "Como calculamos" (tarefa 27) (21/12/2026, decisões em `docs/tarefas/30-ajustes.md`)
- [x] **31.** 🤖 Card "Em breve" (F7) com o botão "Quero!" por recurso: evento `clicou_quero_recurso_pro` e agradecimento, sem cobrança (21/12/2026, decisões em `docs/tarefas/31-em-breve.md`)
- [x] **32.** 🤖 "Sugerir melhoria" (F7), pelo canal decidido em **P5**; evento `feedback_aberto` (21/12/2026, decisões em `docs/tarefas/32-sugerir-melhoria.md`; C16)
- [x] **33.** 🤖 Backup (F8) (21/12/2026, decisões em `docs/tarefas/33-backup.md`)
  - [x] Exportar JSON no formato de `docs/06` (com `versao_schema`) pelo seletor de compartilhamento do Android; evento `backup_exportado`
  - [x] Importar: validar o arquivo, rejeitar inválido ou de versão incompatível sem apagar nada e substituir só após confirmação; evento `backup_importado`
  - [x] Ativar "Restaurar backup" na tela de Boas-vindas (fluxo 7)
  - [x] Teste: exportar e importar restaura os dados de forma idêntica

---

## Bloco 6: Polimento e preparação da loja (semana 5)

- [ ] **34.** 👤 Identidade visual: nome final, logo, ícone do app e paleta. 🤖 Aplicar em `configs/colors.ts`, `colors.xml`, ícones e `yarn splash:generate`
- [x] **35.** 🤖 Revisão de interface: botões e campos grandes, uma ação principal por tela, textos curtos na linguagem do motorista (`docs/05`) (21/12/2026, decisões em `docs/tarefas/35-revisao-interface.md`; C17)
- [x] **36.** 🤖 Conferir todos os critérios de aceitação de `docs/09` (F1–F8) e corrigir o que faltar (22/12/2026, decisões em `docs/tarefas/36-criterios-de-aceitacao.md`)
- [x] **37.** 🤖 Conferir que nenhum evento de analytics leva valor financeiro ou dado pessoal (22/12/2026, decisões em `docs/tarefas/37-privacidade-do-analytics.md`; C18; eventos em `docs/11-eventos-analytics.md`)
  - [ ] 👤 Ver os eventos no DebugView e cadastrar os parâmetros como dimensões personalizadas (`docs/11`)
- [ ] **38.** Política de privacidade (decisões em `docs/tarefas/38-politica-de-privacidade.md`; C19)
  - [x] 🤖 Escrever o texto, no projeto separado `rodou_app_privacy_page` (22/12/2026)
  - [x] 🤖 Link e chave "Estatísticas de uso" em Ajustes (22/12/2026)
  - [x] 👤 Publicar no GitHub Pages: https://bmteam-dev.github.io/rodou_app_privacy_page/ (22/12/2026)
  - [ ] 👤 Revisar o texto, conferir a retenção no Google Analytics e abrir o link pelo app
- [x] **39.** 👤 Gerar a keystore de release, guardá-la fora do repositório e configurar a assinatura. 🤖 Ajustar `android/app/build.gradle` (lê `android/keystore.properties`; sem ele, o release falha, a não ser com `-PallowDebugSigning`; tarefa 49) (20/12/2026)
- [ ] **40.** 🤖 Build de release (`yarn release:android`). 👤 Testar o AAB num aparelho intermediário: abre em menos de 2 s e o Crashlytics recebe um erro de teste
- [x] **49.** 🤖 Revisão de segurança e de padrão do código inteiro (28/12/2026, decisões em `docs/tarefas/49-revisao-de-seguranca.md`; C24 a C27)

---

## Bloco 7: Play Store (semanas 5–7)

- [ ] **41.** 👤 Criar a conta de desenvolvedor (US$ 25)
- [ ] **42.** 👤 Ficha da loja: descrição com palavras-chave, categoria Finanças, ícone, feature graphic e 4–6 screenshots com textos de benefício
- [ ] **43.** 👤 Formulário de Segurança de Dados (decisão C5) e classificação de conteúdo
- [ ] **44.** 👤 Recrutar 12+ testadores (de preferência grupos de motoristas)
- [ ] **45.** 👤 Teste fechado por 14 dias (exigência para conta pessoal nova)
  - [ ] 🤖 Corrigir os problemas e ajustar o que sair do feedback dos testadores

---

## Bloco 8: Lançamento e avaliação (semana 8 em diante)

- [ ] **46.** 👤 Publicar em produção e divulgar em grupos de motoristas
- [ ] **47.** 👤 Acompanhar no Firebase: instalações, retenção D7 e D30, turnos por usuário ativo por semana e cliques em "Quero!"
- [ ] **48.** 👤 30 dias após o lançamento: comparar com as metas de `docs/09` e decidir entre Pro, simplificar o registro ou rever a divulgação. Registrar em `docs/10`

---

## Fora do MVP (não fazer agora)

Login, backup na nuvem, assinatura e anúncios, integração com as plataformas,
OCR, vários veículos, alertas de manutenção, relatórios avançados, exportar
PDF, iOS. Ver `docs/02` e `docs/08`.
