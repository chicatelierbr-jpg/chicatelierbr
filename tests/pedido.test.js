import { test } from 'node:test';
import assert from 'node:assert/strict';
import { linkWhatsapp, mensagemPedido, montarLinhas, textoPreco, totais, validarItem } from '../src/lib/pedido.js';

const produtos = [
  { slug: 't', nome: 'Touca de cetim', modelos: [{ nome: 'Simples' }, { nome: 'Dupla', preco: 35.5 }], preco: 20 },
  { slug: 'n', nome: 'Nécessaire Box' },
  { slug: 'o', nome: 'Organizadores', tamanhos: ['P', 'M'] },
];
const item = (slug, quantidade, extra) => ({ id: slug, slug, quantidade, ...extra });

test('preço sempre é "a partir de"; sem preço fica sob orçamento', () => {
  assert.match(textoPreco(produtos[0]), /A partir de R\$\s20,00/);
  assert.match(textoPreco(produtos[0], 'Dupla'), /35,50/);
  assert.equal(textoPreco(produtos[1]), 'Valor sob orçamento');
});
test('modelo e tamanho obrigatórios', () => {
  assert.ok(validarItem(produtos[0], {}).modelo);
  assert.ok(validarItem(produtos[2], { tamanho: 'G' }).tamanho);
  assert.deepEqual(validarItem(produtos[2], { tamanho: 'P' }), {});
});
test('totais e mensagem', () => {
  const l = montarLinhas([item('t', 2, { modelo: 'Dupla' }), item('n', 1), item('sumiu', 1)], produtos);
  assert.deepEqual(totais(l), { minimo: 7100, semPreco: true });
  const msg = mensagemPedido(l, { responsavel: 'Márcia & Lia #1' }, { nome: 'Cartão de débito', aConfirmar: true });
  assert.match(msg, /^Olá! Gostaria de solicitar um orçamento na CHICATELIER\./);
  assert.match(msg, /Modelo: Dupla\n {3}Quantidade: 2 unidades\./);
  assert.match(msg, /Personalização: a combinar/);
  assert.match(msg, /Cartão de débito \(taxa a confirmar\)/);
  assert.equal(new URL(linkWhatsapp('5598982425300', msg)).searchParams.get('text'), msg);
});
