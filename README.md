# Chicatelier — catálogo virtual com pedidos pelo WhatsApp

React + Vite. Sem banco de dados e sem pagamento no site. Painel de cadastro em `/admin`.

## Parte 1 — Colocar no ar com painel (faça uma vez, de preferência num computador)

1. Crie uma conta gratuita em https://github.com.
2. Clique em **New repository**, nome `chicatelier`, e crie.
3. Extraia o zip do projeto. No repositório, use **uploading an existing file** e arraste TODO O CONTEÚDO
   da pasta `chicatelier` (não a pasta em si). Confirme em **Commit changes**.
   Confira se `netlify.toml` e `package.json` aparecem na primeira tela do repositório.
4. Em https://app.netlify.com: **Add new project → Import an existing project → GitHub** e escolha `chicatelier`.
   Não mude nada (o arquivo `netlify.toml` já configura) e clique em **Deploy**.
5. Se quiser, troque o nome em **Domain management** (ex.: `chicatelier.netlify.app`).

## Parte 2 — Entrar no painel

1. No GitHub: foto do perfil → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Em *Repository access* escolha **Only select repositories → chicatelier**.
   Em *Permissions* adicione **Contents: Read and write**. Gere e copie o código.
3. Abra `https://SEU-SITE.netlify.app/admin/`, clique em **Entrar Usando Token de Acesso** e cole o código.

O código é a sua senha: não envie a ninguém e não use o painel em computador de terceiros.
Quando ele vencer, gere outro. Os dados (textos e fotos) ficam guardados no seu repositório do GitHub.
Se o repositório for público, qualquer pessoa pode ler os arquivos (mas não alterar); pode criá-lo como privado.

## Parte 3 — Logo

**Configurações do site → Marca, textos e WhatsApp → Logo**. Envie o arquivo original (de preferência PNG com
fundo transparente). O site ajusta a altura e mantém a proporção. No mesmo lugar ficam a imagem principal,
a frase, o número do WhatsApp e o aviso de pagamento.

Formas de pagamento e acréscimos (%) também ficam ali: confira as taxas no app do Mercado Pago.

Atenção: o painel converte e reduz imagens grandes (até 1600 px, formato WebP), sem cortar.

## Parte 4 — Cadastrar produtos, preços e fotos

**Produtos → New / Novo**, ou abra um exemplo e edite.

| Campo | Como preencher |
|---|---|
| Tipo de preço | Fixo, A partir de ou Sob orçamento |
| Preço | Ponto para centavos (`25.50`). Vazio = aparece "Sob orçamento" |
| Variações | Ex.: "Para lápis", "Para cadernos"; cada uma pode ter preço próprio |
| Opções de personalização | O que o cliente preenche. "Lista de escolhas" serve para os desenhos |
| Fotografia principal / adicionais | Envie suas fotos e escreva uma descrição curta de cada uma |
| Disponibilidade | "Temporariamente indisponível" bloqueia a compra |
| É um produto de EXEMPLO? | **Desligue** nos produtos reais |

Para **substituir** uma foto, clique nela no campo e escolha outra. As fotos ficam em
`public/imagens/produtos/<produto>/`. Para **remover** um produto, apague-o no painel.

Categorias: **Configurações do site → Categorias**.

## Parte 5 — Publicar as mudanças (economize créditos)

No plano gratuito da Netlify cada publicação gasta 15 dos 300 créditos mensais (cerca de 20 por mês, menos
com as visitas). Por isso o painel **salva sem publicar**. Cadastre tudo o que quiser e depois, na Netlify,
abra **Deploys → Trigger deploy → Deploy site**. Em um ou dois minutos o site atualiza.

Excluir um produto publica na hora. Acompanhe os créditos no painel da Netlify: se acabarem, o site pausa.

## Alternativa rápida, só para ver o site no ar (sem painel)

Arraste a pasta extraída de `chicatelier-so-para-ver.zip` em https://app.netlify.com/drop.
O painel **não funciona** nessa forma, e o que estiver nessa pasta não muda sozinho.

## Para quem programa

Requer Node 22.12+.

    npm install
    npm run dev      # http://localhost:5173
    npm test         # preços, validação e mensagem
    npm run build    # gera dist/

    content/            produtos (1 arquivo por produto), categorias, configurações
    public/imagens/     logo e fotos
    src/componentes/    Foto, Galeria, CartaoProduto
    src/paginas/        Inicio, Catalogo, Produto, Carrinho
    src/lib/pedido.js   preços, totais e mensagem do WhatsApp
    scripts/gerar-admin.js  campos do painel
