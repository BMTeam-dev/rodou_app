# Problemas do negócio

Problemas de produto em estudo. Nada aqui está decidido: as decisões ficam em
`10-decisoes.md`.

## Problema de fricção ao inserir quilometragem

**Status: [Sugestão]**, em 28/12/2026. Não implementar sem confirmação.

### O problema

O custo do combustível sai dos km rodados, então o km é essencial. Mas o
hodômetro é um número grande, às vezes difícil de ler, e o motorista o informa
todos os dias. O km inicial já vem preenchido com o último km final; o final é
sempre digitado inteiro.

### Ideia: ler o número por uma foto do painel (OCR)

É possível fazer a leitura no próprio aparelho, sem internet e sem servidor.

1. **Foto:** ao encerrar o turno, a pessoa toca em "Ler do painel" e o app abre
   a câmera do Android, o que normalmente dispensa a permissão de câmera.
2. **Leitura:** o ML Kit, do Google, devolve os textos da imagem e a posição de
   cada um. É gratuito e soma alguns MB ao app.
3. **Escolha do número certo:** o painel também mostra velocidade, hora,
   temperatura, trip e autonomia. Uma função pura filtra os candidatos pelo km
   inicial: com início em 84.312, "84.495" faz sentido; "22", "18:40" e "310",
   não.
4. **Confirmação:** o campo vem preenchido, e a pessoa confere e salva. Se nada
   servir, ela digita. O app nunca salva sozinho.
5. **Descarte:** a foto é apagada logo após a leitura.

### Onde costuma falhar

- **Dígitos de sete segmentos**, comuns em motos e carros populares: o OCR
  genérico foi feito para texto impresso e erra mais neles. É o maior risco,
  porque esse é o nosso público.
- **Reflexo, tela escura, foto tremida** ou hodômetro mecânico com um dígito no
  meio da virada.
- **Primeiro uso:** sem um km anterior para comparar, é mais difícil saber qual
  número é o hodômetro.

### O que pesa na decisão

- São duas bibliotecas nativas novas (câmera e OCR). Falta confirmar se
  funcionam com o React Native 0.87 e o R8.
- A foto não sai do aparelho, mas o ML Kit pode enviar métricas de uso ao
  Google. Isso teria que entrar na política de privacidade e no formulário da
  Play Store.

### Avaliação

É um bom atalho, mas não deve ser o caminho principal. Digitar só os km rodados
(por exemplo, "187", lido no trip) é mais rápido que abrir a câmera, enquadrar e
conferir. A foto ajuda mais quem usa o km total do painel.

### Como validar antes de construir

1. Juntar de 20 a 30 fotos reais de painéis, de carros e motos, de dia e à
   noite.
2. Fazer um protótipo separado do app e medir quantas ele acerta.
3. Abaixo de uns 90% de acerto (referência inicial, a confirmar), não colocar no
   app: corrigir um número errado irrita mais do que digitar.
