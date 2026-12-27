# CHICATELIER — passo a passo

Catálogo com carrinho e pedido pelo WhatsApp. Produtos e fotos ficam no Supabase; o site fica na Netlify.
O site não cobra nem calcula frete.

Faça pelo computador e **desligue a tradução automática do navegador**, para os nomes dos botões
ficarem iguais aos daqui. Siga na ordem.

## Parte 1 — Criar o banco de dados (Supabase)

1. Entre em https://supabase.com, crie a conta e clique em **New project**. Nome: `chicatelier`.
   Crie uma senha do banco e guarde. Região: **South America (São Paulo)**. Plano **Free**.
2. No menu lateral, abra **SQL Editor**. Abra o arquivo `supabase/instalar.sql` no Bloco de Notas,
   copie TUDO, cole e clique em **Run**. Deve aparecer "Success".
3. **Authentication → Users → Add user → Create new user**. E-mail `chicatelier.br@gmail.com`,
   crie a senha do painel (diferente da senha do banco) e marque **Auto Confirm User**.
4. **Authentication → Sign In / Providers**: desligue **Allow new users to sign up** e salve.
5. Volte ao **SQL Editor**, cole o conteúdo de `supabase/liberar-administradora.sql` e clique em **Run**.
   O resultado precisa mostrar **1**.
6. Copie dois dados (botão **Connect** ou **Project Settings → API Keys**):
   - **Project URL** (termina em `.supabase.co`)
   - **Publishable key** (começa com `sb_publishable_`)

   NUNCA use nem envie a ninguém a chave **secret** / **service_role**.

## Parte 2 — Ligar a Netlify ao banco

No seu projeto na Netlify: **Project configuration → Environment variables → Add a variable**. Crie duas:

| Nome (exatamente assim) | Valor |
|---|---|
| `VITE_SUPABASE_URL` | a Project URL |
| `VITE_SUPABASE_ANON_KEY` | a Publishable key |

## Parte 3 — Enviar os arquivos novos ao GitHub

1. Extraia o zip (botão direito → **Extrair tudo**).
2. No GitHub, abra o repositório `chicatelierbr` → **Add file → Upload files**.
3. Abra a pasta `chicatelier` extraída, selecione tudo (**Ctrl+A**) e **arraste** para o GitHub.
   Clique em **Commit changes**.
4. Apague a pasta do painel antigo: abra `public` → `admin` → botão **...** → **Delete directory** →
   **Commit changes**. (Só a `admin` que está DENTRO de `public`. A `admin` da primeira tela é a nova.)
5. A Netlify publica sozinha. Espere aparecer **Published**. Se você fez a Parte 2 depois do envio,
   use **Deploys → Trigger deploy → Deploy project**.

## Parte 4 — Usar o painel

Abra `seu-site.netlify.app/admin` e entre com o e-mail e a senha da Parte 1.

- **Produtos:** criar, editar, preço, modelos, tamanhos, fotos, pronta-entrega ou sob encomenda,
  marcar ou desmarcar "no site".
- **Serviços:** bordados, ajustes e reparos.
- **Categorias** e **Site:** textos, logo, imagem principal, políticas e pagamentos.
- **Backup:** baixar e restaurar.

O que você salvar aparece no site sem publicar de novo (atualize a página).

### Primeiro teste (faça antes de divulgar)

1. Coloque uma foto e um preço em um produto e salve.
2. Abra o site no celular e confira se apareceram.
3. Coloque no carrinho e envie o pedido para conferir a mensagem no WhatsApp.
4. Desmarque "no site" e confira se o produto sumiu.

## Cuidados

- **Plano gratuito do Supabase:** o projeto é pausado após 1 semana sem uso. O site tem uma tarefa
  diária para evitar, mas sem garantia. Se o catálogo não carregar, entre no Supabase e reative.
- **Espaço:** 1 GB para fotos. O painel reduz cada foto antes de enviar.
- **Backup:** baixe pelo painel uma vez por mês e depois de mudanças grandes. Ele guarda os textos e
  cadastros, **não os arquivos das fotos**: guarde as originais no computador.
- **Senha esquecida:** no Supabase, em **Authentication → Users**.
