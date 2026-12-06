
import {
  shorten,
  resolve,
  deleteLink,
} from '../src/lib/services/linkShortener';

let totalTestes = 0;
let testesAprovados = 0;

function verificar(condicao: boolean, mensagem: string): void {
  totalTestes++;

  if (condicao) {
    testesAprovados++;
    console.log(`OK: ${mensagem}`);
  } else {
    console.error(`FALHOU: ${mensagem}`);
  }
}

console.log('\n--- TESTES DO LINK SHORTENER ---\n');

// 1. Encurtar uma URL
const urlOriginal = 'https://www.google.com';
const codigo = shorten(urlOriginal);

verificar(
  typeof codigo === 'string' && codigo.length === 7,
  'Gera código curto de 7 caracteres.'
);

verificar(
  /^[a-zA-Z0-9]{7}$/.test(codigo),
  'Código possui apenas caracteres alfanuméricos.'
);

// 2. Resolver uma URL
verificar(
  resolve(codigo) === new URL(urlOriginal).toString(),
  'Recupera corretamente a URL original.'
);

// 3. Código inexistente
verificar(
  resolve('inexistente') === null,
  'Retorna null para código inexistente.'
);

// 4. Remover um link
verificar(
  deleteLink(codigo) === true,
  'Remove corretamente um link existente.'
);

verificar(
  resolve(codigo) === null,
  'Link removido não pode mais ser resolvido.'
);

// 5. Remover link inexistente
verificar(
  deleteLink('inexistente') === false,
  'Retorna false ao remover código inexistente.'
);

// 6. Validar URL inválida
let rejeitouUrlInvalida = false;

try {
  shorten('endereco-invalido');
} catch {
  rejeitouUrlInvalida = true;
}

verificar(
  rejeitouUrlInvalida,
  'Rejeita URL inválida.'
);

// 7. Rejeitar protocolo não permitido
let rejeitouProtocolo = false;

try {
  shorten('ftp://exemplo.com');
} catch {
  rejeitouProtocolo = true;
}

verificar(
  rejeitouProtocolo,
  'Rejeita protocolo diferente de HTTP e HTTPS.'
);

// 8. Validar URL vazia
let rejeitouUrlVazia = false;

try {
  shorten('');
} catch {
  rejeitouUrlVazia = true;
}

verificar(
  rejeitouUrlVazia,
  'Rejeita URL vazia.'
);

console.log('\n--- RESULTADO DOS TESTES ---');
console.log(`Aprovados: ${testesAprovados}/${totalTestes}`);
console.log(`Reprovados: ${totalTestes - testesAprovados}`);

if (testesAprovados === totalTestes) {
  console.log('\nTODOS OS TESTES FORAM CONCLUÍDOS COM SUCESSO!');
} else {
  console.error('\nEXISTEM TESTES QUE PRECISAM DE CORREÇÃO.');
  process.exitCode = 1;
}
