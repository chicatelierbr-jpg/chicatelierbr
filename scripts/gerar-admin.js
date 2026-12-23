// Gera public/admin/config.yml. O repositório é detectado sozinho na Netlify.
import { writeFileSync } from 'node:fs';

const url = process.env.REPOSITORY_URL || '';
const achado = url.match(/github\.com[/:]([^/]+\/[^/]+?)(\.git)?$/);
const repo = process.env.CMS_REPO || (achado ? achado[1] : 'SEU-USUARIO/chicatelier');

const texto = (label, name, extra = {}) => ({ label, name, widget: 'string', ...extra });
const longo = (label, name) => ({ label, name, widget: 'text', required: false });
const sim = (label, name, def = false, hint) => ({ label, name, widget: 'boolean', default: def, required: false, hint });
const imagem = (label, name, extra = {}) => ({ label, name, widget: 'image', required: false, ...extra });

const config = {
  backend: { name: 'github', repo, branch: process.env.BRANCH || 'main', skip_ci: true },
  media_folder: 'public/imagens/marca',
  public_folder: '/imagens/marca',
  media_libraries: {
    default: { config: { transformations: { raster_image: { format: 'webp', quality: 85, width: 1600, height: 1600 } } } },
  },
  slug: { encoding: 'ascii', clean_accents: true },
  collections: [
    {
      name: 'produtos', label: 'Produtos', label_singular: 'Produto',
      folder: 'content/produtos', create: true, format: 'json', extension: 'json',
      slug: '{{slug}}', identifier_field: 'nome', summary: '{{nome}}',
      media_folder: '/public/imagens/produtos/{{slug}}',
      public_folder: '/imagens/produtos/{{slug}}',
      fields: [
        texto('Nome do produto', 'nome'),
        { label: 'Categoria', name: 'categoria', widget: 'relation', collection: 'site', file: 'categorias',
          value_field: 'categorias.*.id', display_fields: ['categorias.*.nome'], search_fields: ['categorias.*.nome'] },
        longo('Descrição', 'descricao'),
        imagem('Fotografia principal', 'foto'),
        texto('Descrição da foto principal (acessibilidade)', 'fotoAlt', { required: false }),
        { label: 'Fotografias adicionais', name: 'galeria', widget: 'list', required: false, fields: [
          imagem('Fotografia', 'imagem', { required: true }), texto('Descrição da foto', 'alt', { required: false })] },
        { label: 'Tipo de preço', name: 'tipoPreco', widget: 'select', default: 'orcamento', options: [
          { label: 'Preço fixo', value: 'fixo' }, { label: 'A partir de', value: 'a_partir' }, { label: 'Sob orçamento', value: 'orcamento' }] },
        { label: 'Preço (R$)', name: 'preco', widget: 'number', value_type: 'float', min: 0, required: false,
          hint: 'Use ponto para centavos: 25.50. Deixe vazio se for sob orçamento.' },
        { label: 'Disponibilidade', name: 'disponibilidade', widget: 'select', default: 'encomenda', options: [
          { label: 'Disponível', value: 'disponivel' }, { label: 'Sob encomenda', value: 'encomenda' },
          { label: 'Pronta entrega', value: 'pronta' }, { label: 'Temporariamente indisponível', value: 'indisponivel' }] },
        texto('Prazo estimado', 'prazo', { required: false }),
        { label: 'Variações', name: 'variacoes', widget: 'list', required: false, label_singular: 'Variação', fields: [
          texto('Nome da variação', 'nome'),
          { label: 'Preço desta variação (R$, opcional)', name: 'preco', widget: 'number', value_type: 'float', min: 0, required: false }] },
        { label: 'Opções de personalização (campos que o cliente preenche)', name: 'campos', widget: 'list', required: false, label_singular: 'Campo', summary: '{{rotulo}}', fields: [
          texto('Pergunta / nome do campo', 'rotulo'),
          { label: 'Tipo', name: 'tipo', widget: 'select', default: 'texto', options: [
            { label: 'Texto curto', value: 'texto' }, { label: 'Texto longo', value: 'longo' }, { label: 'Lista de escolhas', value: 'escolha' }] },
          sim('Obrigatório?', 'obrigatorio'),
          { label: 'Escolhas (só para lista)', name: 'escolhas', widget: 'list', required: false, field: texto('Escolha', 'escolha') },
          texto('Mostrar somente na variação', 'somenteNaVariacao', { required: false, hint: 'Escreva o nome exato da variação, ou deixe vazio.' })] },
        { label: 'Composição (kits)', name: 'composicao', widget: 'list', required: false, field: texto('Item', 'item') },
        longo('Aviso ao cliente (ex.: a toalha é fornecida pelo cliente)', 'aviso'),
        longo('Informações adicionais', 'informacoes'),
        sim('Destaque na página inicial', 'destaque'),
        sim('É um produto de EXEMPLO?', 'exemplo'),
        { label: 'Ordem (menor aparece primeiro)', name: 'ordem', widget: 'number', value_type: 'int', default: 50, required: false },
      ],
    },
    {
      name: 'site', label: 'Configurações do site',
      files: [
        { name: 'config', label: 'Marca, textos e WhatsApp', file: 'content/config.json', format: 'json', fields: [
          imagem('Logo', 'logo'),
          imagem('Imagem principal da página inicial', 'imagemPrincipal'),
          texto('Descrição da imagem principal', 'imagemPrincipalAlt', { required: false }),
          texto('Chamada da campanha (ex.: Volta às aulas)', 'chamada', { required: false }),
          texto('Título da página inicial', 'titulo'),
          { label: 'Frase da página inicial', name: 'frase', widget: 'text' },
          { label: 'Formas de pagamento', name: 'pagamentos', widget: 'list', summary: '{{nome}}', fields: [
            texto('Nome', 'nome'), sim('Taxa a confirmar no WhatsApp', 'aConfirmar'), { label: 'Acréscimo (%)', name: 'acrescimo', widget: 'number', value_type: 'float', min: 0, default: 0, required: false, hint: 'Use ponto: 4.98' }, texto('Aviso extra (ex.: juros do parcelamento)', 'observacao', { required: false })] },
          texto('Chave Pix', 'chavePix', { required: false }),
          texto('Banco da chave Pix', 'bancoPix', { required: false }),
          longo('Observação sobre o pagamento', 'notaPagamento'),
          texto('WhatsApp que recebe os pedidos (só números, com 55 e DDD)', 'whatsapp', { pattern: ['^55\\d{10,11}$', 'Ex.: 5598982425300'] }),
          texto('Link do catálogo no WhatsApp', 'catalogoWhatsapp', { required: false }),
          longo('Aviso de pagamento e entrega', 'avisoPagamento'),
          ...[['passos', 'Passo a passo da compra'], ['politica', 'Política de compra']].map(([name, label]) => (
            { label, name, widget: 'list', summary: '{{titulo}}', fields: [texto('Título', 'titulo'), { label: 'Texto', name: 'texto', widget: 'text' }] })),
        ] },
        { name: 'categorias', label: 'Categorias', file: 'content/categorias.json', format: 'json', fields: [
          { label: 'Categorias', name: 'categorias', widget: 'list', summary: '{{nome}}', fields: [
            texto('Identificador (sem espaços nem acentos, não mude depois)', 'id', { pattern: ['^[a-z0-9-]+$', 'Só letras minúsculas, números e hífen'] }),
            texto('Nome', 'nome'), texto('Descrição curta', 'descricao', { required: false })] },
        ] },
      ],
    },
  ],
};

// JSON é um YAML válido, então não precisa de biblioteca extra.
writeFileSync(new URL('../public/admin/config.yml', import.meta.url), JSON.stringify(config, null, 2));
