# 03. Funcionalidades e regras de negócio

Regras gerais (valem para todo o app):

- **RG1.** Valores em dinheiro são armazenados como **inteiros em centavos**. Nunca usar ponto flutuante para dinheiro.
- **RG2.** Moeda e formatação em **pt-BR** (ex.: `R$ 1.234,56`, vírgula decimal).
- **RG3.** O "dia" de um registro é a **data local do aparelho** em que ele começou. Um turno que cruza a meia-noite pertence ao dia em que começou.
- **RG4.** Quando um cálculo divide por zero (horas = 0, km = 0), exibir `—` em vez de um número.
- **RG5.** Todo registro pode ser editado e excluído. A exclusão pede confirmação.
- **RG6.** Nenhum dado sai do aparelho, exceto eventos anônimos de analytics e relatórios de erro (ver `10-decisoes.md`, C5).

---

## F1. Configuração inicial (onboarding)

**Por que existe:** os cálculos de lucro dependem de consumo, preço do combustível e custo fixo.

- Exibida apenas no primeiro uso. Deve levar menos de 1 minuto.
- Campos:

| Campo | Obrigatório | Regra |
|---|---|---|
| Tipo de veículo | Sim | `carro` ou `moto` |
| Combustível | Sim | `gasolina`, `etanol`, `gnv`, `flex` |
| Consumo médio (km/l ou km/m³ para GNV) | Sim | > 0. Sem valor pré-preenchido (C9) |
| Preço do combustível (R$ por litro ou m³) | Sim | > 0 |
| Plataformas que usa | Sim (mín. 1) | Seleção múltipla: Uber, 99, inDrive, iFood, Rappi, Loggi, Outros |
| Custo fixo mensal | Não | ≥ 0. Ex.: aluguel do carro, parcela, seguro |
| Dias de trabalho planejados por mês | Não | 1 a 31. Padrão 26 (C7) |
| Meta de lucro mensal | Não | > 0 |

- Todos os campos podem ser alterados depois em Configurações (F8).

## F2. Registro de turno

**Por que existe:** o turno é a unidade de trabalho do motorista e a base de todos os cálculos.

### F2.1 Turno ao vivo
- **Iniciar turno:** informa o km inicial do odômetro. O campo vem pré-preenchido com o último km final registrado. Pede também o preço do combustível no dia, pré-preenchido com o último informado; ele atualiza a configuração do veículo, como o abastecimento (C23). A hora de início é registrada automaticamente.
- **Encerrar turno:** informa o km final e o faturamento de cada plataforma selecionada no onboarding. A hora de fim é registrada automaticamente.
- Regras:
  - Só pode existir **um turno em andamento** por vez.
  - `km_final ≥ km_inicial`. Se for menor, bloquear com mensagem de erro.
  - Os faturamentos são ≥ 0. Um turno com faturamento total zero é permitido.
  - Se o turno passar de 16 horas, pedir confirmação ao encerrar ("Você esqueceu de encerrar o turno?") e permitir ajustar a hora de fim.

### F2.2 Registro rápido (turno já encerrado)
- Para quem esqueceu de registrar ao vivo.
- Campos: data, duração (horas e minutos), km rodados e faturamento por plataforma.
- Regras: duração > 0; km rodados ≥ 0.

### F2.3 Custo de combustível do turno
- Calculado ao **encerrar ou salvar** o turno, e guardado no próprio turno (*snapshot*):
  ```
  custo_por_km_combustivel = preco_combustivel / consumo_medio
  custo_combustivel_turno  = km_rodados × custo_por_km_combustivel
  ```
- Mudanças posteriores no preço ou no consumo **não alteram** turnos já salvos. Ao editar o km de um turno, o custo é recalculado com o snapshot de preço e consumo daquele turno.

## F3. Abastecimento

**Por que existe:** mantém o preço do combustível atualizado sem esforço do usuário.

- Campos: data, valor pago (R$), quantidade (litros ou m³), km do odômetro (opcional).
- Ao salvar: `preco_combustivel = valor_pago / quantidade`, que atualiza a configuração do veículo, se não houver um preço mais recente: outro abastecimento ou um turno ao vivo num dia posterior (C24).
- **O valor do abastecimento NÃO entra como despesa no lucro** (C10). O combustível já é contado pelo km rodado (F2.3). Isso evita contar duas vezes e evita que "dia de abastecer" pareça dia de prejuízo.
- Editar ou excluir um abastecimento **não muda** o preço do combustível (C12).

## F4. Despesas avulsas

**Por que existe:** captura custos do dia além do combustível.

- Campos: data (padrão: hoje), valor, categoria e descrição (opcional).
- Categorias: `alimentacao`, `lavagem`, `manutencao`, `pedagio`, `estacionamento`, `outros`.
- Despesas entram no lucro do dia em que foram registradas.

## F5. Tela "Hoje"

**Por que existe:** entrega a promessa do produto numa olhada.

Indicadores do dia atual:

```
faturamento_dia   = soma dos faturamentos dos turnos do dia
combustivel_dia   = soma de custo_combustivel_turno dos turnos do dia
despesas_dia      = soma das despesas do dia
custo_fixo_dia    = custo_fixo_mensal / dias_planejados_mes   (só em dias com ao menos 1 turno)

lucro_liquido_dia = faturamento_dia − combustivel_dia − despesas_dia − custo_fixo_dia
horas_dia         = soma das durações dos turnos do dia
ganho_por_hora    = lucro_liquido_dia / horas_dia
km_dia            = soma dos km rodados dos turnos do dia
custo_por_km      = (combustivel_dia + despesas_dia + custo_fixo_dia) / km_dia
```

- Destaque principal: **lucro líquido do dia**. Valor negativo aparece em vermelho. O ganho por hora segue a mesma cor (C21).
- Exibir também: faturamento bruto, total de custos, ganho por hora, duração do turno (soma, se houver mais de um; `—` até encerrar o primeiro), km rodados e custo por km (C20).
- Link **"Como calculamos"**, que explica as fórmulas em linguagem simples.
- Num dia sem turno, o custo fixo não é descontado, e a tela mostra um estado vazio com um botão para iniciar turno.
- O custo fixo só é descontado quando o primeiro turno do dia é encerrado. Até lá, no lugar do lucro, a tela mostra o custo fixo do dia e avisa que o lucro aparece ao encerrar (C22). Uma despesa já registrada conta normalmente no período.

## F6. Histórico e meta

**Por que existe:** mostra a evolução e mantém o usuário engajado.

- Abas **Semana** (segunda a domingo) e **Mês** (mês civil), com navegação para períodos anteriores.
- Para o período: lucro líquido total, faturamento, custos, horas, km e ganho médio por hora.
- Lista de dias com o lucro de cada um, incluindo os dias só com abastecimento (C15). Ao tocar num dia, abre o detalhe com os turnos, despesas e abastecimentos (C11), editáveis.
- Lucro do período = soma dos lucros diários (mesmas fórmulas de F5).
- **Meta mensal** (se definida): barra de progresso `lucro_mes / meta_mensal` e quanto falta.
- O histórico guarda **todos os dados**, sem limite no MVP.
- O custo fixo de todos os dias, inclusive dos meses passados, vem da configuração atual: mudar o custo fixo em Ajustes recalcula o histórico (C14).

## F7. Interesse em recursos Pro e feedback

**Por que existe:** mede a hipótese H4 e coleta sugestões.

- Card "Em breve" listando recursos Pro (relatórios, comparação entre plataformas, exportar PDF, backup na nuvem), com o botão **"Quero!"**.
- O clique registra um evento de analytics e mostra um agradecimento. Não existe compra.
- Botão **"Sugerir melhoria"** em Configurações: abre o app de e-mail com o assunto e a versão do app preenchidos (C16).

## F8. Configurações e backup

- Editar: veículo, combustível, consumo, preço, plataformas, custo fixo, dias planejados e meta.
- **Exportar backup:** gera um arquivo JSON com todos os dados, compartilhado pelo seletor do Android.
- **Importar backup:** lê um JSON exportado pelo app e **substitui** os dados atuais, após confirmação explícita.
- O backup tem o campo `versao_schema`. Rejeitar arquivos inválidos ou de versão incompatível com uma mensagem clara.
- Links: "Como calculamos", política de privacidade e versão do app.
- **Estatísticas de uso:** chave para desligar o analytics, ligada por padrão. Os relatórios de erro continuam (C19).
