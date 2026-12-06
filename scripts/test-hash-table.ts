import { HashTable } from '../src/lib/data-structures/HashTable';
import type { Link } from '../src/types/link';

function verificar(condicao: boolean, mensagem: string): void {
  if (!condicao) {
    throw new Error(`FALHOU: ${mensagem}`);
  }

  console.log(`OK: ${mensagem}`);
}

function verificarErro(operacao: () => void, mensagem: string): void {
  let erro: unknown;

  try {
    operacao();
  } catch (capturado) {
    erro = capturado;
  }

  verificar(erro instanceof Error, mensagem);
}

function criarLink(codigo: string): Link {
  return {
    originalUrl: `https://exemplo.com/${codigo}`,
    shortCode: codigo,
    createdAt: new Date(),
    clicks: 0,
  };
}

// Reproduz o cálculo djb2 para encontrar chaves que colidem.
function calcularIndice(chave: string): number {
  let hash = 5381;

  for (let i = 0; i < chave.length; i++) {
    hash = (hash * 33 + chave.charCodeAt(i)) >>> 0;
  }

  return hash % 32;
}

const tabela = new HashTable();

console.log('\n--- TESTES DA HASHTABLE ---\n');

// 1. Estado inicial
verificar(tabela.isEmpty(), 'A tabela começa vazia.');
verificar(tabela.size() === 0, 'O tamanho inicial é zero.');
verificar(tabela.getOccupancyReport().buckets.length === 32, 'Existem 32 buckets.');

const relatorioInicial = tabela.getOccupancyReport();

verificar(relatorioInicial.capacity === 32, 'A capacidade é 32.');
verificar(relatorioInicial.totalElements === 0, 'Não existem elementos inicialmente.');
verificar(relatorioInicial.occupiedBuckets === 0, 'Todos os buckets começam vazios.');
verificar(relatorioInicial.emptyBuckets === 32, 'Existem 32 buckets vazios.');
verificar(relatorioInicial.maxChainLength === 0, 'A maior cadeia começa em zero.');
verificar(relatorioInicial.loadFactor === 0, 'O fator de carga começa em zero.');

// 2. Inserção e busca
const link1 = criarLink('link1');

tabela.insert('link1', link1);

verificar(tabela.size() === 1, 'A inserção aumenta o tamanho.');
verificar(
  tabela.get('link1')?.originalUrl === link1.originalUrl,
  'A busca encontra o link inserido.'
);
verificar(
  tabela.get('inexistente') === undefined,
  'A busca de uma chave inexistente retorna undefined.'
);

// 3. Atualização de chave existente
const linkAtualizado = criarLink('link1-atualizado');

tabela.insert('link1', linkAtualizado);

verificar(tabela.size() === 1, 'Atualizar uma chave não aumenta o tamanho.');
verificar(
  tabela.get('link1')?.shortCode === 'link1-atualizado',
  'A chave existente recebe o novo valor.'
);

// 4. Encontrar quatro chaves que colidem
const chavesPorBucket: string[][] = Array.from({ length: 32 }, () => []);

let chavesColisao: string[] = [];
let indiceColisao = -1;

for (let i = 0; i < 10000; i++) {
  const chave = `colisao-${i}`;
  const indice = calcularIndice(chave);

  chavesPorBucket[indice].push(chave);

  if (chavesPorBucket[indice].length === 4) {
    chavesColisao = chavesPorBucket[indice];
    indiceColisao = indice;
    break;
  }
}

verificar(
  chavesColisao.length === 4,
  'Foram encontradas quatro chaves para testar colisões.'
);

const tabelaColisoes = new HashTable();
const chavesInseridas = chavesColisao.slice(0, 3);

for (const chave of chavesInseridas) {
  tabelaColisoes.insert(chave, criarLink(chave));
}

const relatorioColisoes = tabelaColisoes.getOccupancyReport();

verificar(relatorioColisoes.totalElements === 3, 'Relatório identifica três elementos.');
verificar(relatorioColisoes.occupiedBuckets === 1, 'Relatório identifica um bucket ocupado.');
verificar(relatorioColisoes.emptyBuckets === 31, 'Relatório identifica 31 buckets vazios.');
verificar(relatorioColisoes.maxChainLength === 3, 'Relatório identifica cadeia de tamanho três.');
verificar(relatorioColisoes.loadFactor === 3 / 32, 'Relatório calcula corretamente o fator de carga.');

verificar(
  tabelaColisoes.getOccupancyReport().buckets[indiceColisao] === 3,
  'Três elementos foram armazenados no mesmo bucket.'
);
verificar(
  JSON.stringify(tabelaColisoes.getStructureReport()[indiceColisao].keys) ===
    JSON.stringify(chavesInseridas),
  'As chaves colidentes são encadeadas na ordem de inserção.'
);

for (const chave of chavesInseridas) {
  verificar(
    tabelaColisoes.get(chave)?.shortCode === chave,
    `A chave colidente ${chave} pode ser recuperada.`
  );
}

verificar(
  tabelaColisoes.get(chavesColisao[3]) === undefined,
  'Uma chave ausente no mesmo bucket retorna undefined.'
);

for (const chave of chavesInseridas) {
  tabelaColisoes.insert(chave, criarLink(`${chave}-atualizado`));
}

verificar(
  tabelaColisoes.size() === 3 &&
    tabelaColisoes.getOccupancyReport().buckets[indiceColisao] === 3,
  'Atualizar chaves colidentes não altera o tamanho ou a ocupação.'
);
for (const chave of chavesInseridas) {
  verificar(
    tabelaColisoes.get(chave)?.shortCode === `${chave}-atualizado`,
    `A chave colidente ${chave} foi atualizada.`
  );
}

// 5. Remoção do meio, do primeiro e do último nó
verificar(
  tabelaColisoes.remove(chavesColisao[1]),
  'Remove o nó do meio da lista encadeada.'
);

verificar(
  tabelaColisoes.get(chavesColisao[0]) !== undefined &&
    tabelaColisoes.get(chavesColisao[2]) !== undefined,
  'Os demais nós permanecem acessíveis após remover o nó do meio.'
);

verificar(
  tabelaColisoes.remove(chavesColisao[0]),
  'Remove o primeiro nó da lista encadeada.'
);

verificar(
  tabelaColisoes.get(chavesColisao[2]) !== undefined,
  'O último nó permanece acessível após remover o primeiro.'
);

verificar(
  tabelaColisoes.remove(chavesColisao[2]),
  'Remove o último nó da lista encadeada.'
);

verificar(
  tabelaColisoes.getOccupancyReport().buckets[indiceColisao] === 0 &&
    tabelaColisoes.isEmpty(),
  'O bucket fica vazio após as três remoções.'
);

// 6. Remoção de chave inexistente
verificar(
  tabela.remove('chave-inexistente') === false,
  'A remoção de uma chave inexistente retorna false.'
);

// 7. Validação de entradas
for (const chave of ['', '   ']) {
  verificarErro(
    () => tabela.insert(chave, link1),
    'Inserção rejeita chave vazia.'
  );
  verificarErro(() => tabela.get(chave), 'Busca rejeita chave vazia.');
  verificarErro(() => tabela.remove(chave), 'Remoção rejeita chave vazia.');
}

verificarErro(
  () => Reflect.apply(tabela.insert, tabela, [null, link1]),
  'Inserção rejeita chave que não é string.'
);
verificarErro(
  () => Reflect.apply(tabela.get, tabela, [null]),
  'Busca rejeita chave que não é string.'
);
verificarErro(
  () => Reflect.apply(tabela.insert, tabela, ['valida', null]),
  'Inserção rejeita valor inválido.'
);

// 8. Estado final
verificar(tabela.size() === 1, 'O tamanho final está correto.');
verificar(!tabela.isEmpty(), 'A tabela ainda possui um registro.');

console.log('\n--- TODOS OS TESTES FORAM CONCLUÍDOS ---');
