# Instalação e acesso

## Antes de instalar

Ainda não existe uma versão distribuída dos pacotes AuronForge. Não execute os comandos de instalação abaixo até receber a confirmação de uma versão e do seu acesso aos pacotes. Não use 0.0.0 como versão de consumo.

O destino planejado é o GitHub Packages privado. A documentação é pública, mas a instalação requer uma conta GitHub com permissão de leitura dos pacotes.

## Preparar o registry

No projeto consumidor, direcione apenas o escopo AuronForge para o GitHub Packages:

```ini
@auronforge:registry=https://npm.pkg.github.com
```

As demais dependências continuam usando o registry padrão do projeto.

Para autenticar uma estação de trabalho, use um personal access token (classic) com o escopo mínimo read:packages e os acessos concedidos pela organização. Se a organização exigir SSO, autorize o token para ela.

```sh
npm login --scope=@auronforge --auth-type=legacy --registry=https://npm.pkg.github.com
```

Informe sua conta e o token somente no prompt local do npm. Não cole credenciais no site, em exemplos de código, commits, tickets ou logs. Mantenha a configuração que contém autenticação fora do versionamento.

Em GitHub Actions, o GITHUB_TOKEN pode ler os pacotes quando o repositório consumidor receber esse acesso. Outros ambientes devem receber a credencial pelo mecanismo de secrets da ferramenta. O token não pertence ao bundle do frontend.

## Instalar uma versão confirmada

Os exemplos a seguir são modelos para a primeira distribuição. Substitua VERSAO_CONFIRMADA pela versão exata informada na entrega, sem usar latest ou presumir um número inicial.

Para React:

```sh
npm install --save-exact @auronforge/react@VERSAO_CONFIRMADA @auronforge/components@VERSAO_CONFIRMADA @auronforge/tokens@VERSAO_CONFIRMADA
```

Para consumir o núcleo Web Components:

```sh
npm install --save-exact @auronforge/components@VERSAO_CONFIRMADA @auronforge/tokens@VERSAO_CONFIRMADA
```

Os três pacotes iniciam com versões alinhadas. Confira os peers da versão entregue antes de instalar; não use force ou legacy-peer-deps para ocultar incompatibilidades.

## Resolver falhas de acesso

- 401: confira a autenticação local e a validade da credencial, sem expô-la.
- 403: confira a permissão da conta/repositório consumidor e eventual autorização de SSO.
- 404: confira o nome, a versão efetivamente publicada e o acesso. Um recurso privado pode não ser visível para uma conta sem permissão.
- Erro de peer: compare os requisitos do pacote com as versões do consumidor antes de alterar dependências.

Referência: [autenticação e instalação no GitHub Packages](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry).
