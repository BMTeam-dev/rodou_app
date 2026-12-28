# 10. Registro de decisões

Atualize este arquivo sempre que uma decisão for tomada. Quando uma sugestão for aprovada, mova-a para "Confirmadas", com a data.

## Confirmadas

| # | Decisão | Data |
|---|---|---|
| C1 | O produto é um app financeiro de nicho para motoristas e entregadores de aplicativo | 2026-12-17 |
| C2 | O foco é mostrar o lucro real (faturamento menos custos), não só o faturamento | 2026-12-17 |
| C3 | O modelo de negócio previsto é freemium com assinatura Pro (os detalhes estão em P2 e S5) | 2026-12-17 |
| C4 | Stack técnica (resolve P1): React Native + TypeScript, com a estrutura do projeto player-2 (Redux Toolkit, React Navigation, styled-components, React Native Paper). Detalhes em `07-arquitetura-tecnica.md` | 2026-12-19 |
| C5 | Analytics anônimo (resolve P4): Firebase Analytics + Crashlytics, sem login; usuários ativos e retenção medidos pelo ID de instalação do Firebase | 2026-12-19 |
| C6 | Biblioteca de SQLite: `@op-engineering/op-sqlite` (JSI, New Architecture, sem dependência do Expo, MIT). Validada no RN 0.87.1 com o SQLite 3.55.0. Migrações versionadas próprias, via `PRAGMA user_version`. Alternativa, se der problema: `react-native-nitro-sqlite` | 2026-12-20 |
| C7 | Custo fixo (aprova S4): `custo_fixo_mensal ÷ dias_planejados_mes`, descontado só em dias com ao menos 1 turno. Sem dias planejados informados, o divisor é 26 | 2026-12-20 |
| C8 | Público (resolve P7): motoristas de carro e entregadores de moto desde o MVP. O onboarding pergunta o tipo de veículo | 2026-12-20 |
| C9 | Consumo médio sem valor pré-preenchido no onboarding (rejeita S7): o motorista informa o próprio consumo | 2026-12-20 |
| C10 | Abastecimento fora do lucro (aprova S6): o valor pago no abastecimento não entra no lucro nem como despesa; o combustível entra só pelo custo por km rodado de cada turno (F2.3). O abastecimento serve para atualizar o preço do combustível | 2026-12-20 |
| C11 | O Detalhe do dia (T10) lista também os abastecimentos do dia, marcados como fora do lucro (C10), para que eles possam ser editados e excluídos (RG5) | 2026-12-21 |
| C12 | Editar ou excluir um abastecimento não muda o preço do combustível da configuração. O preço só muda ao registrar um abastecimento novo (F3) ou em Ajustes | 2026-12-21 |
| C13 | Turno em andamento conta como dia trabalhado (aprova S9): o custo fixo do dia é descontado desde o início do turno, e a tela Hoje mostra o lucro a partir de −custo fixo. **Substituída pela C22** | 2026-12-21 |
| C14 | Custo fixo do histórico pela configuração atual (aprova S10): mudar o custo fixo ou os dias planejados recalcula também os meses passados. "Como calculamos" avisa. Guardar o custo fixo por mês (snapshot) fica para depois, com migração que usa a configuração atual como valor dos meses anteriores | 2026-12-21 |
| C15 | A lista de dias do Histórico inclui os dias só com abastecimento, com lucro zero e a nota "Só abastecimento": sem a linha, não haveria como abrir o Detalhe do dia para editar ou excluir esse abastecimento (C11). Os totais do período não mudam (C10) | 2026-12-21 |
| C16 | Canal do "Sugerir melhoria" (resolve P5): e-mail, por ser mais profissional e impessoal. O botão abre o app de e-mail, para bmteamdev@gmail.com, com assunto e versão do app preenchidos | 2026-12-21 |
| C17 | Tamanhos da interface (docs/05, "botões e campos grandes"): tudo que recebe toque tem no mínimo 48dp de altura (mínimo do Android), e o botão principal de cada tela tem 56dp. O "Quero!" de "Em breve" fica com contorno, para Ajustes não ter vários botões cheios competindo | 2026-12-21 |
| C18 | Sem dados de publicidade: a coleta do ID de publicidade e as permissões de anúncio que o Firebase Analytics traz ficam desligadas. O app não tem anúncios, e o analytics é anônimo (C5). O `ANDROID_ID` e o uso dos dados para anúncios também ficam desligados | 2026-12-22 |
| C19 | Ajustes tem a chave "Estatísticas de uso", ligada por padrão, que desliga o Firebase Analytics. Os relatórios de erro continuam. A política de privacidade fica num projeto separado, publicada no GitHub Pages, com a BMTeam como responsável | 2026-12-22 |
| C20 | Hoje e Detalhe do dia mostram a duração do turno ao lado do ganho por hora. Com mais de um turno encerrado, é a soma ("Duração dos turnos"). Muda a decisão da tarefa 26, que deixava as horas de fora: sem elas, um ganho por hora estranho não tinha explicação na tela | 2026-12-24 |
| C21 | O ganho por hora segue a cor do lucro: verde se positivo, vermelho se negativo, branco se for zero ou não houver valor. Vale em Hoje, Detalhe do dia e Histórico; os outros indicadores continuam brancos | 2026-12-24 |
| C22 | Substitui a C13: o custo fixo do dia só é descontado ao encerrar o primeiro turno. Enquanto isso, Hoje e Detalhe do dia mostram "Seu custo fixo de hoje é R$ X. O lucro aparece quando você encerrar o turno.", e o Histórico mostra "Em andamento". Motivo: começar o dia no vermelho parecia prejuízo | 2026-12-24 |
| C23 | Iniciar turno pede o preço do combustível no dia, porque ele muda quase diariamente. O campo vem com o último preço, é obrigatório e atualiza a configuração do veículo. O custo do turno continua usando o preço configurado no encerramento (F2.3), então um abastecimento no meio do turno ainda vale | 2026-12-24 |
| C24 | O abastecimento só atualiza o preço do combustível (F3) se não houver um preço mais recente: outro abastecimento ou um turno ao vivo (C23) num dia posterior ao dele. Antes, lançar um abastecimento de meses atrás trocava o preço de hoje. A tela avisa quando o preço não muda | 2026-12-28 |
| C25 | O banco local não é criptografado no MVP: fica na área privada do app, protegida pelo Android, e o app não tem login nem dado bancário. O risco aceito é um aparelho com root ou uma extração forense. Se mudar, a op-sqlite aceita SQLCipher, com a chave no Android Keystore. O app também não pede permissão de armazenamento | 2026-12-28 |
| C26 | Os dados também não vão na transferência do Android para um celular novo, nem no backup em nuvem do sistema (RG6). Para trocar de celular, a pessoa usa o backup em arquivo (F8) | 2026-12-28 |
| C27 | Com as "Estatísticas de uso" desligadas (C19), tocar em "Quero!" avisa que o pedido não foi enviado e não o marca como feito, para a pessoa poder ligar e pedir de novo | 2026-12-28 |

## Sugestões (aguardando aprovação)

| # | Sugestão | Onde impacta |
|---|---|---|
| S1 | MVP 100% gratuito, sem anúncios e sem pagamento, focado em validar uso | 02, 08 |
| S2 | Somente Android no MVP | 02, 07 |
| S3 | Sem login e sem backend; dados locais com backup em arquivo JSON | 02, 03 (F8) |
| S5 | Divisão grátis x Pro descrita em `08-futuro.md` | 08 |
| S8 | Cronograma de 8 semanas descrito em `09` | 09 |

## Pendentes (decidir antes de implementar)

| # | Questão | Opções | Bloqueia |
|---|---|---|---|
| P2 | Preço do Pro | R$ 9,90/mês (ideia inicial) ou R$ 7,90/mês + R$ 49,90/ano (sugestão) | Versão Pro |
| P3 | Nome definitivo do app | "Rodou" é provisório; verificar disponibilidade na Play Store e no INPI | Publicação |
| P6 | O que acontece com o histórico dos usuários do MVP quando o limite de 30 dias do Pro entrar? | Manter ilimitado para quem já usava, ou aplicar o limite com aviso | Versão Pro |
| P8 | Lembrete diário (notificação) no MVP? | Fora do MVP (atual) ou incluir | 02 |

## Observação

P1 e P4 foram resolvidos em 2026-12-19 (C4 e C5), e P7 em 2026-12-20 (C8). A S7 foi rejeitada em 2026-12-20 (C9), e a S6 aprovada no mesmo dia (C10). C11 e C12 (2026-12-21) fecham os pontos de edição de abastecimento deixados em aberto na tarefa 22. A S9 foi aprovada no mesmo dia (C13), e a S10 também (C14). C15 veio com o Detalhe do dia (tarefa 29), e o P5 foi resolvido no mesmo dia (C16). C17 veio com a revisão de interface (tarefa 35).
