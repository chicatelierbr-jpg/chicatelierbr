import { test } from 'node:test';
import assert from 'node:assert/strict';
import { linkWhatsapp, mensagemPedido, montarLinhas, preco, totais, validarItem } from '../src/lib/pedido.js';

const produtos = [
  { slug: 'a', nome: 'Toalha', tipoPreco: 'fixo', preco: 19.9, variacoes: [{ nome: 'P' }, { nome: 'G', preco: 25.1 }],
    campos: [{ rotulo: 'Nome', obrigatorio: true }, { rotulo: 'Desenho', obrigatorio: true, somenteNaVariacao: 'G' }] },
  { slug: 'b', nome: 'Avental', tipoPreco: 'a_partir', preco: 30 },
  { slug: 'c', nome: 'Kit Lírio', tipoPreco: 'orcamento', preco: 999 },
  { slug: 'd', nome: 'Sem preço', tipoPreco: 'fixo' },
];
const item = (slug, quantidade, extra = {}) => ({ id: slug, slug, quantidade, respostas: {}, ...extra });

test('preços: fixo, variação, orçamento e preço ausente', () => {
  assert.equal(preco(produtos[0], 'P').valor, 1990);
  assert.equal(preco(produtos[0], 'G').valor, 2510);
  assert.equal(preco(produtos[2]).valor, null);
  assert.equal(preco(produtos[3]).tipo, 'orcamento');
});

test('totais separam fixo, "a partir de" e orçamento', () => {
  const l = montarLinhas([item('a', 3, { variacao: 'P', respostas: { Nome: 'x' } }), item('b', 2), item('c', 5)], produtos);
  assert.deepEqual(totais(l), { subtotal: 5970, aPartirDe: 6000, temFixo: true, temOrcamento: true });
});

test('campos obrigatórios e condicionais', () => {
  assert.deepEqual(Object.keys(validarItem(produtos[0], { respostas: {} })), ['variacao', 'Nome']);
  assert.deepEqual(Object.keys(validarItem(produtos[0], { variacao: 'G', respostas: { Nome: 'x' } })), ['Desenho']);
  assert.deepEqual(validarItem(produtos[0], { variacao: 'P', respostas: { Nome: 'x' } }), {});
});

test('produto removido do catálogo sai do carrinho', () => {
  assert.equal(montarLinhas([item('zzz', 1)], produtos).length, 0);
});

test('mensagem preserva acentos, emojis, & e #', () => {
  const l = montarLinhas([item('c', 1)], produtos);
  const msg = mensagemPedido(l, { responsavel: 'João & Lia #2 💛', observacoes: '100% algodão' });
  const url = new URL(linkWhatsapp('55 88 8242-5300', msg));
  assert.equal(url.pathname, '/558882425300');
  assert.equal(url.searchParams.get('text'), msg);
  assert.match(msg, /Kit Lírio/);
  assert.match(msg, /Valor: Valor a confirmar/);
  assert.doesNotMatch(msg, /999/);
  assert.doesNotMatch(msg, /Subtotal/);
});

test('acréscimo da forma de pagamento vale sobre o subtotal definido', () => {
  const l = montarLinhas([item('a', 2, { variacao: 'P', respostas: { Nome: 'x' } })], produtos);
  const msg = mensagemPedido(l, {}, { nome: 'Cartão de crédito à vista', acrescimo: 4.98 });
  assert.match(msg, /acréscimo de 4,98%/);
  assert.match(msg, /Subtotal com acréscimo: R\$\s41,78/);
});

test('taxa a confirmar não mostra percentual nem soma valor', () => {
  const l = montarLinhas([item('a', 1, { variacao: 'P', respostas: { Nome: 'x' } })], produtos);
  const msg = mensagemPedido(l, {}, { nome: 'Cartão de débito', aConfirmar: true });
  assert.match(msg, /Cartão de débito \(taxa a confirmar\)/);
  assert.doesNotMatch(msg, /%|com acréscimo/);
});
