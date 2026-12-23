// Regras de preço, carrinho e mensagem. Sem React, para poder testar.
export const moeda = (centavos) =>
  (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const centavos = (v) => (Number(v) > 0 ? Math.round(Number(v) * 100) : null);

export function preco(produto, nomeVariacao) {
  const variacao = produto.variacoes?.find((v) => v.nome === nomeVariacao);
  if (produto.tipoPreco === 'orcamento') return { tipo: 'orcamento', valor: null };
  const valor = centavos(variacao?.preco) ?? centavos(produto.preco);
  return valor === null ? { tipo: 'orcamento', valor: null } : { tipo: produto.tipoPreco, valor };
}

export function textoPreco(produto, nomeVariacao) {
  const p = preco(produto, nomeVariacao);
  if (p.tipo === 'orcamento') return 'Sob orçamento';
  return (p.tipo === 'a_partir' ? 'A partir de ' : '') + moeda(p.valor);
}

export const camposVisiveis = (produto, variacao) =>
  (produto.campos || []).filter((c) => !c.somenteNaVariacao || c.somenteNaVariacao === variacao);

export const quantidadeValida = (q) => Math.min(999, Math.max(1, Math.floor(Number(q)) || 1));

export function validarItem(produto, item) {
  const erros = {};
  if (produto.variacoes?.length && !produto.variacoes.some((v) => v.nome === item.variacao))
    erros.variacao = 'Escolha uma opção.';
  for (const c of camposVisiveis(produto, item.variacao)) {
    if (c.obrigatorio && !String(item.respostas?.[c.rotulo] ?? '').trim())
      erros[c.rotulo] = `Preencha “${c.rotulo}” para continuar.`;
  }
  return erros;
}

// Junta o carrinho salvo com o catálogo atual: o preço nunca vem do navegador.
export function montarLinhas(carrinho, produtos) {
  return carrinho.flatMap((item) => {
    const produto = produtos.find((p) => p.slug === item.slug);
    if (!produto || produto.disponibilidade === 'indisponivel') return [];
    const p = preco(produto, item.variacao);
    const respostas = camposVisiveis(produto, item.variacao)
      .map((c) => [c.rotulo, String(item.respostas?.[c.rotulo] ?? '').trim()])
      .filter(([, v]) => v);
    return [{ ...item, produto, respostas, preco: p, total: p.valor === null ? null : p.valor * item.quantidade,
      pendente: Object.keys(validarItem(produto, item)).length > 0 }];
  });
}

export function totais(linhas) {
  const soma = (tipo) => linhas.filter((l) => l.preco.tipo === tipo).reduce((s, l) => s + l.total, 0);
  return {
    subtotal: soma('fixo'),
    aPartirDe: soma('a_partir'),
    temFixo: linhas.some((l) => l.preco.tipo === 'fixo'),
    temOrcamento: linhas.some((l) => l.preco.tipo === 'orcamento'),
  };
}

export function textoValorLinha(l) {
  if (l.preco.tipo === 'orcamento') return 'Valor a confirmar';
  const prefixo = l.preco.tipo === 'a_partir' ? 'A partir de ' : '';
  return prefixo + moeda(l.total);
}

export const percentual = (n) => `${Number(n || 0).toLocaleString('pt-BR')}%`;
export const comAcrescimo = (valor, pct) => valor + Math.round((valor * (Number(pct) || 0)) / 100);

export function mensagemPedido(linhas, cliente, pagamento) {
  const t = totais(linhas);
  const v = (x) => String(x ?? '').trim() || 'Não informado';
  const itens = linhas.map((l, i) => [
    `${i + 1}. ${l.quantidade}x ${l.produto.nome}${l.produto.exemplo ? ' [PRODUTO DE EXEMPLO]' : ''}`,
    l.variacao && `   Opção: ${l.variacao}`,
    ...l.respostas.map(([k, r]) => `   ${k}: ${r}`),
    `   Valor: ${textoValorLinha(l)}`,
  ].filter(Boolean).join('\n'));

  const resumo = [
    t.temFixo && `Subtotal dos itens com preço definido: ${moeda(t.subtotal)}`,
    t.aPartirDe > 0 && `Itens "a partir de": mínimo de ${moeda(t.aPartirDe)} (a confirmar)`,
    t.temOrcamento && 'Há itens com valor a confirmar (sob orçamento).',
    pagamento && `Forma de pagamento: ${pagamento.nome}${pagamento.aConfirmar ? ' (taxa a confirmar)' : ''}${!pagamento.aConfirmar && pagamento.acrescimo > 0 ? ` (acréscimo de ${percentual(pagamento.acrescimo)}${pagamento.observacao ? `, ${pagamento.observacao}` : ''})` : ''}`,
    !pagamento?.aConfirmar && pagamento?.acrescimo > 0 && t.temFixo && `Subtotal com acréscimo${pagamento.observacao ? ' (antes dos juros)' : ''}: ${moeda(comAcrescimo(t.subtotal, pagamento.acrescimo))}`,
  ].filter(Boolean).join('\n');

  return [
    'Olá! Gostaria de solicitar um pedido na Chicatelier.',
    'Segue meu pedido:',
    itens.join('\n\n'),
    resumo,
    `Dados do responsável:\n${v(cliente.responsavel)}${cliente.telefone?.trim() ? `\nTelefone: ${cliente.telefone.trim()}` : ''}`,
    `Nome da criança:\n${v(cliente.crianca)}`,
    `Escola:\n${v(cliente.escola)}`,
    `Turma:\n${v(cliente.turma)}`,
    `Observações:\n${v(cliente.observacoes)}`,
    'Aguardo a confirmação dos valores, disponibilidade e prazo de entrega.',
  ].filter(Boolean).join('\n\n');
}

export const linkWhatsapp = (numero, mensagem) =>
  `https://wa.me/${String(numero).replace(/\D/g, '')}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ''}`;
