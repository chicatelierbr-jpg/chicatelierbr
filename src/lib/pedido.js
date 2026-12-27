// Regras de preço, carrinho e mensagem. Sem React, para poder testar.
export const moeda = (centavos) => (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const centavos = (v) => (Number(v) > 0 ? Math.round(Number(v) * 100) : null);

// Todo preço é inicial ("a partir de"): o valor final é confirmado no atendimento.
export const precoInicial = (produto, modelo) =>
  centavos(produto.modelos?.find((m) => m.nome === modelo)?.preco) ?? centavos(produto.preco);

export function textoPreco(produto, modelo) {
  let valor = precoInicial(produto, modelo);
  if (!modelo) {
    const todos = [valor, ...(produto.modelos || []).map((m) => centavos(m.preco))].filter((x) => x !== null);
    valor = todos.length ? Math.min(...todos) : null;
  }
  return valor === null ? 'Valor sob orçamento' : `A partir de ${moeda(valor)}`;
}

export const percentual = (n) => `${Number(n || 0).toLocaleString('pt-BR')}%`;
export const quantidadeValida = (q) => Math.min(999, Math.max(1, Math.floor(Number(q)) || 1));

export function validarItem(produto, item) {
  const erros = {};
  if (produto.modelos?.length && !produto.modelos.some((m) => m.nome === item.modelo)) erros.modelo = 'Escolha o modelo.';
  if (produto.tamanhos?.length && !produto.tamanhos.includes(item.tamanho)) erros.tamanho = 'Escolha o tamanho.';
  return erros;
}

// Junta o carrinho salvo com o catálogo atual: o preço nunca vem do navegador.
export function montarLinhas(carrinho, produtos) {
  return carrinho.flatMap((item) => {
    const produto = produtos.find((p) => p.slug === item.slug && p.tipo !== 'servico');
    if (!produto) return [];
    const valor = precoInicial(produto, item.modelo);
    return [{ ...item, produto, total: valor === null ? null : valor * item.quantidade,
      pendente: Object.keys(validarItem(produto, item)).length > 0 }];
  });
}

export const totais = (linhas) => ({
  minimo: linhas.reduce((s, l) => s + (l.total ?? 0), 0),
  semPreco: linhas.some((l) => l.total === null),
});

export const textoValorLinha = (l) => (l.total === null ? 'Valor a confirmar' : `A partir de ${moeda(l.total)}`);

export function textoPagamento(p) {
  if (!p) return '';
  if (p.aConfirmar) return `${p.nome} (taxa a confirmar)`;
  return Number(p.acrescimo) > 0 ? `${p.nome} (acréscimo de ${percentual(p.acrescimo)})` : p.nome;
}

export function mensagemPedido(linhas, cliente, pagamento) {
  const limpo = (x) => String(x ?? '').trim();
  const itens = linhas.map((l, i) => [
    `${i + 1}. ${l.produto.nome}`,
    l.modelo && `   Modelo: ${l.modelo}`,
    l.tamanho && `   Tamanho: ${l.tamanho}`,
    `   Quantidade: ${l.quantidade} ${l.quantidade === 1 ? 'unidade' : 'unidades'}.`,
    `   Personalização: ${limpo(l.personalizacao) || 'a combinar'}`,
    l.total !== null && `   Valor inicial: ${textoValorLinha(l)}`,
  ].filter(Boolean).join('\n'));
  const dados = [
    limpo(cliente.responsavel) && `Nome: ${limpo(cliente.responsavel)}`,
    limpo(cliente.telefone) && `Telefone: ${limpo(cliente.telefone)}`,
    pagamento && `Forma de pagamento preferida: ${textoPagamento(pagamento)}`,
    limpo(cliente.observacoes) && `Observações: ${limpo(cliente.observacoes)}`,
  ].filter(Boolean).join('\n');
  return [
    'Olá! Gostaria de solicitar um orçamento na CHICATELIER.', 'MEU PEDIDO:', itens.join('\n\n'), dados,
    'Gostaria de receber o orçamento e as informações sobre o prazo de produção.', 'Obrigada!',
  ].filter(Boolean).join('\n\n');
}

export const linkWhatsapp = (numero, mensagem) =>
  `https://wa.me/${String(numero).replace(/\D/g, '')}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ''}`;
