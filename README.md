# LinkHash — Encurtador de Links com Tabela Hash

**Trabalho Final de Estrutura de Dados I — Projeto N3**

## 1. Sobre o projeto

O LinkHash é uma aplicação web desenvolvida para encurtar URLs, facilitando o compartilhamento de endereços longos por meio de códigos curtos e únicos.

O principal objetivo do projeto é demonstrar, na prática, a utilização de uma **Tabela de Espalhamento (Hash Table)** implementada manualmente em TypeScript, aplicando os conceitos estudados na disciplina de Estrutura de Dados I.

A aplicação permite cadastrar links, gerar códigos curtos, pesquisar e remover registros, redirecionar usuários para os endereços originais e acompanhar a quantidade de acessos.

Os dados são armazenados em memória durante a execução do servidor, não havendo persistência após o encerramento do processo.

## 2. Estrutura de dados utilizada

A estrutura central do projeto é uma Hash Table com capacidade inicial de **32 buckets**, utilizando a função hash **djb2** para distribuir as chaves.

A implementação foi desenvolvida pela equipe, sem utilizar estruturas nativas como `Map` para substituir o funcionamento da tabela.

Os arquivos responsáveis pela estrutura são:

- `src/types/link.ts`: define o tipo de dados utilizado para representar um link.
- `src/lib/data-structures/HashNode.ts`: implementa os nós que armazenam chave, valor e referência para o próximo elemento.
- `src/lib/data-structures/HashTable.ts`: implementa a Tabela Hash, incluindo a função hash, inserção, busca, remoção e relatórios de ocupação.
- `src/lib/services/link-service.ts`: integra as operações da estrutura de dados às funcionalidades da aplicação.

### 2.1. Função hash djb2

A função djb2 inicia o acumulador com o valor 5381 e percorre os caracteres da chave, atualizando o cálculo por meio da seguinte operação:

`hash = hash * 33 + códigoDoCaractere`

O índice do bucket é calculado utilizando o resto da divisão do hash pela capacidade da tabela:

`índice = hash % 32`

Dessa maneira, os índices possíveis ficam entre 0 e 31.

### 2.2. Tratamento de colisões

Quando duas ou mais chaves diferentes produzem o mesmo índice, ocorre uma colisão.

Para resolver esse problema, foi utilizado o método de **encadeamento separado (Separate Chaining)**.

Cada bucket pode armazenar uma lista simplesmente encadeada de nós. Cada nó contém a chave, o valor associado e uma referência para o próximo nó, permitindo armazenar vários elementos no mesmo bucket.

Novas chaves são adicionadas ao final da lista; ao inserir uma chave existente, seu valor é atualizado sem aumentar o tamanho da tabela. A busca retorna `undefined` quando a chave não existe. Inserção, busca e remoção rejeitam chaves vazias ou compostas apenas por espaços.

### 2.3. Complexidade

Considerando uma distribuição adequada das chaves, as operações de inserção, busca e remoção apresentam custo médio O(1).

No pior caso, quando muitos elementos são direcionados ao mesmo bucket, o custo pode chegar a O(n), devido à necessidade de percorrer a lista encadeada.

## 3. Requisitos funcionais

- **RF01:** permitir o cadastro de uma URL original.
- **RF02:** gerar um código curto e único para cada link.
- **RF03:** permitir a busca de links cadastrados pelo código.
- **RF04:** redirecionar o usuário para a URL original ao acessar o código curto.
- **RF05:** contabilizar a quantidade de acessos de cada link.
- **RF06:** permitir a remoção de links cadastrados.
- **RF07:** apresentar a ocupação dos buckets da Tabela Hash.
- **RF08:** permitir visualizar a distribuição das chaves e identificar colisões.

## 4. Requisitos não funcionais

- **RNF01 — Tecnologias:** aplicação desenvolvida utilizando TypeScript, Next.js e React.
- **RNF02 — Estrutura própria:** implementação manual da Hash Table e dos seus nós.
- **RNF03 — Colisões:** utilização de encadeamento separado por listas simplesmente encadeadas.
- **RNF04 — Desempenho:** buscar complexidade média O(1) nas operações por chave, considerando uma boa distribuição dos elementos.
- **RNF05 — Capacidade:** inicialização da tabela com 32 buckets.
- **RNF06 — Armazenamento:** manutenção dos registros em memória durante a execução do servidor.
- **RNF07 — Usabilidade:** apresentar mensagens de sucesso e erro durante as operações.
- **RNF08 — Validação:** validar as URLs cadastradas, aceitando endereços com protocolos HTTP e HTTPS.

## 5. Manual do usuário

### 5.1. Cadastrar um link

1. Acesse a página inicial do LinkHash.
2. Informe a URL original no campo de cadastro.
3. Clique no botão para encurtar o link.
4. O sistema irá gerar um código curto e apresentar a confirmação do cadastro.

### 5.2. Acessar um link encurtado

1. Utilize o endereço curto gerado pela aplicação.
2. Acesse o endereço pelo navegador.
3. O sistema localizará o código na Hash Table e redirecionará o usuário para a URL original.
4. A quantidade de acessos do link será incrementada.

### 5.3. Pesquisar um link

1. Informe o código curto no campo de pesquisa.
2. Execute a pesquisa.
3. O sistema apresentará o resultado correspondente, caso o registro exista.

### 5.4. Remover um link

1. Informe o código curto na seção **Remover link** e clique em **Remover link**.
2. Como alternativa, utilize o botão **Remover** ao lado do registro na listagem.
3. Após a confirmação, o registro será excluído da Hash Table.

### 5.5. Visualizar a Tabela Hash

A interface apresenta os buckets da estrutura, permitindo observar:

- Os índices de 0 a 31.
- As chaves armazenadas em cada bucket.
- A quantidade de elementos por bucket.
- A distribuição dos registros.
- A ocorrência de colisões.

Essa visualização permite compreender como a função hash distribui os elementos e como o encadeamento separado resolve colisões.

As ações exibem mensagens de sucesso ou erro. Se a listagem não puder ser carregada, utilize **Tentar carregar novamente**; dados já exibidos podem estar desatualizados até a atualização. Também é possível usar **Atualizar listagem** para conferir o estado atual após uma falha de conexão.

## 6. Instalação e execução

### 6.1. Pré-requisitos

- Node.js (versão LTS recomendada).
- npm, instalado junto com o Node.js.
- Git, para clonar o repositório.

### 6.2. Clonando o repositório

```bash
git clone https://github.com/Davi-Cyber-Security/encurtador_de_link.git
cd encurtador_de_link
```

### 6.3. Instalando as dependências

```bash
npm install
```

### 6.4. Executando a aplicação

```bash
npm run dev
```

Após iniciar o servidor, abra o navegador e acesse:

`http://localhost:3000`

### 6.5. Gerando a versão de produção

Para compilar a aplicação:

```bash
npm run build
```

Para executar a versão compilada:

```bash
npm run start
```

### 6.6. Testando a tabela hash

Compile e execute o teste de inserção, busca, colisões, atualização, validação e remoção:

```bash
npx tsc scripts/test-hash-table.ts --module commonjs --target es2017 --skipLibCheck --outDir .next/hash-tests
node .next/hash-tests/scripts/test-hash-table.js
```

Para verificar também o cadastro, a consulta e a remoção pela API:

```bash
npx tsc scripts/test-links-api.ts --module commonjs --target es2017 --skipLibCheck --outDir .next/api-tests
node .next/api-tests/scripts/test-links-api.js
```

## 7. Tecnologias utilizadas

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Node.js
- npm
- Git e GitHub

## 8. Equipe

- Davi
- Thiago
- Mateus
- Daniel

## 9. Comandos úteis

| Comando | Descrição |
|---|---|
| `npm install` | Instala as dependências do projeto. |
| `npm run dev` | Inicia o servidor de desenvolvimento. |
| `npm run build` | Gera a versão de produção. |
| `npm run start` | Executa a versão de produção. |
| `npm run lint` | Verifica problemas de código com ESLint. |

## 10. Considerações finais

O desenvolvimento do LinkHash possibilitou aplicar os conceitos de estruturas de dados estudados na disciplina de Estrutura de Dados I.

A implementação manual da Tabela Hash permitiu trabalhar com funções de espalhamento, distribuição de chaves, tratamento de colisões por encadeamento separado e operações de inserção, busca e remoção.

Além da implementação da estrutura, o projeto apresenta uma aplicação prática por meio de um encurtador de URLs, demonstrando como os conceitos de estruturas de dados podem ser utilizados na resolução de problemas reais.