import { HashTable } from '../src/lib/data-structures/HashTable';
import type { Link } from '../src/types/link';

function verificar(condicao: boolean, mensagem: string): void {
  if (!condicao) {
    throw new Error(`FALHOU: ${mensagem}`);
  }

  console.log(`OK: ${mensagem}`);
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
verificar(tabela.getOccupancyReport().length === 32, 'Existem 32 buckets.');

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

// 4. Encontrar três chaves que colidem
const chavesPorBucket: string[][] = Array.from({ length: 32 }, () => []);

let chavesColisao: string[] = [];
let indiceColisao = -1;

for (let i = 0; i < 10000; i++) {
  const chave = `colisao-${i}`;
  const indice = calcularIndice(chave);

  chavesPorBucket[indice].push(chave);

  if (chavesPorBucket[indice].length === 3) {
    chavesColisao = chavesPorBucket[indice];
    indiceColisao = indice;
    break;
  }
}

verificar(
  chavesColisao.length === 3,
  'Foram encontradas três chaves para testar colisões.'
);

for (const chave of chavesColisao) {
  tabela.insert(chave, criarLink(chave));
}

verificar(
  tabela.getOccupancyReport()[indiceColisao] === 3,
  'Três elementos foram armazenados no mesmo bucket.'
);

// 5. Remoção do primeiro, do meio e do último nó
verificar(
  tabela.remove(chavesColisao[2]),
  'Remove o primeiro nó da lista encadeada.'
);

verificar(
  tabela.remove(chavesColisao[1]),
  'Remove o nó do meio da lista encadeada.'
);

verificar(
  tabela.remove(chavesColisao[0]),
  'Remove o último nó da lista encadeada.'
);

verificar(
  tabela.getOccupancyReport()[indiceColisao] === 0,
  'O bucket fica vazio após as três remoções.'
);

// 6. Remoção de chave inexistente
verificar(
  tabela.remove('chave-inexistente') === false,
  'A remoção de uma chave inexistente retorna false.'
);

// 7. Estado final
verificar(tabela.size() === 1, 'O tamanho final está correto.');
verificar(!tabela.isEmpty(), 'A tabela ainda possui um registro.');

console.log('\n--- TODOS OS TESTES FORAM CONCLUÍDOS ---');
