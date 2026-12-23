import config from '../../content/config.json';
import cats from '../../content/categorias.json';

const arquivos = import.meta.glob('../../content/produtos/*.json', { eager: true, import: 'default' });

export const produtos = Object.entries(arquivos)
  .map(([caminho, p]) => ({ ...p, slug: caminho.split('/').pop().replace('.json', '') }))
  .sort((a, b) => (a.ordem ?? 50) - (b.ordem ?? 50) || a.nome.localeCompare(b.nome, 'pt-BR'));

export const categorias = cats.categorias;
export { config };

export const disponibilidades = {
  disponivel: 'Disponível', encomenda: 'Sob encomenda', pronta: 'Pronta entrega', indisponivel: 'Temporariamente indisponível',
};
