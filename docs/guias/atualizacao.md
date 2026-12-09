# Atualização de versões

## Estado inicial

Ainda não existe uma distribuição para atualizar. A versão técnica 0.0.0 do workspace não identifica um pacote liberado e nenhum canal Stable foi disponibilizado.

## Quando houver uma versão distribuída

Tokens, components e react iniciam em um grupo de versões SemVer alinhadas. Use a versão exata confirmada na entrega e confira o changelog correspondente. Uma versão Experimental não deve ser tratada como Stable.

Antes de atualizar:

1. Leia as mudanças, instruções de migração e limitações da versão.
2. Confira os peers e os exports usados pela aplicação.
3. Atualize os pacotes do grupo de forma consistente e versione o lockfile do consumidor.
4. Execute build, testes de integração, verificações visuais e de acessibilidade aplicáveis ao seu uso.
5. Registre a versão anterior para poder revertê-la caso necessário.

Não substitua um contrato público por um caminho interno para contornar uma mudança incompatível. Se um cenário não estiver coberto na documentação, registre a necessidade antes de adotar a versão.

## Catálogo e versão consumida

Previews de branches mostram trabalho em revisão. O endereço oficial mostra a documentação que foi promovida; isso não significa que qualquer pacote exibido já tenha sido distribuído. Confira sempre a disponibilidade e a versão informadas na entrega do pacote que você está instalando.
