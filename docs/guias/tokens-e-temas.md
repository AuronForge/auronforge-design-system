# Tokens e temas

O pacote @auronforge/tokens concentra o CSS compartilhado de tokens e temas, sem depender de Lit ou React.

## Estado atual

O workspace já reserva o pacote e o export de CSS @auronforge/tokens/tokens.css. O arquivo atual é de preparação: não contém o catálogo definitivo de tokens nem valores de produção. Ainda não há versão distribuída para consumidores.

Por esse motivo, este guia não apresenta nomes de variáveis, paletas ou um mecanismo de troca de tema como contratos disponíveis. A documentação desses contratos acompanhará a entrega dos foundations.

## Consumo previsto

Depois da distribuição de uma versão aprovada, o consumidor poderá carregar o CSS pelos exports públicos do pacote. As instruções dessa versão indicarão onde aplicar o tema, como escolher Light/Dark e quais tokens podem ser personalizados.

Não copie valores de protótipos para a aplicação como se fossem tokens definitivos. Use os nomes e os valores documentados na versão efetivamente adotada.

## Integração com componentes

Os componentes devem consumir os contratos de tokens aprovados. Mudanças em nomes, significado ou valores precisam trazer exemplos atualizados e evidências aplicáveis ao consumidor. A possibilidade de tema não certifica contraste ou acessibilidade da aplicação inteira.
