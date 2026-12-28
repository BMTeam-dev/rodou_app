# 04. Fluxos principais

## Fluxo 1: Primeiro uso

1. O usuário abre o app pela primeira vez.
2. Tela de boas-vindas com a promessa: "Descubra quanto você realmente lucra".
3. Onboarding (F1): veículo → combustível e consumo → preço → plataformas → opcionais (custo fixo, dias planejados, meta).
4. Os campos opcionais têm o botão "Pular".
5. Ao concluir, vai para a tela **Hoje**, em estado vazio, com o botão "Iniciar turno".

## Fluxo 2: Dia de trabalho típico (turno ao vivo)

1. Em **Hoje**, o usuário toca em **Iniciar turno**.
2. Confirma ou ajusta o km inicial e o preço do combustível no dia (os dois pré-preenchidos) e toca em **Começar**.
3. A tela Hoje passa a mostrar "Turno em andamento desde HH:MM" e o botão **Encerrar turno**.
4. No fim, toca em **Encerrar turno**, informa o km final e o faturamento por plataforma e toca em **Salvar**.
5. A tela Hoje é atualizada com o lucro do dia.
6. O usuário pode fazer mais de um turno no mesmo dia; os valores se somam.

## Fluxo 3: Registro rápido (esqueceu de registrar)

1. Em **Hoje** ou no **Histórico**, toca em "+" e escolhe **Turno já encerrado**.
2. Informa a data, a duração, os km rodados e o faturamento por plataforma.
3. Salva. O dia correspondente é recalculado.

## Fluxo 4: Abastecer

1. Toca em "+" e escolhe **Abastecimento**.
2. Informa o valor pago e a quantidade (e o km, opcional).
3. Salva. O preço do combustível do veículo é atualizado.
4. Mensagem: "Preço do combustível atualizado para R$ X,XX". Num abastecimento antigo, com preço mais recente já informado, o preço não muda e a mensagem diz isso (C24).

## Fluxo 5: Registrar uma despesa

1. Toca em "+" e escolhe **Despesa**.
2. Informa o valor e a categoria (e a descrição, opcional; a data vem como hoje).
3. Salva. O lucro do dia é recalculado.

## Fluxo 6: Consultar resultados

1. Abre a aba **Histórico**.
2. Alterna entre **Semana** e **Mês** e navega pelos períodos anteriores.
3. Toca num dia para ver o detalhe e editar ou excluir registros.

## Fluxo 7: Trocar de celular (backup)

1. No celular antigo: Configurações → **Exportar backup** → compartilha o arquivo (WhatsApp, Drive, e-mail).
2. No celular novo: instala o app → Configurações → **Importar backup** → escolhe o arquivo → confirma a substituição.
3. Se o celular novo ainda não passou pelo onboarding, a tela de boas-vindas oferece também a opção "Restaurar backup".
