# Especificação de Requisitos — LinkHash

|                |                                                    |
| -------------- | -------------------------------------------------- |
| **Sistema**    | LinkHash — Encurtador de Links com Tabela Hash     |
| **Disciplina** | Estrutura de Dados I — Trabalho Final (Projeto N3) |
| **Equipe**     | Davi, Thiago, Mateus e Daniel                      |
| **Versão**     | 1.0 — dezembro de 2026                             |

---

## 1. Introdução

Este documento descreve os Requisitos Funcionais (RF) e Não Funcionais (RNF) do **LinkHash**, aplicação web que encurta URLs e armazena os registros em uma Tabela Hash implementada manualmente, com 32 buckets, função hash djb2 e tratamento de colisões por encadeamento separado.

---

## 2. Requisitos Funcionais

### 2.1. Gerenciamento de links

**RF01 — Cadastrar link**
O sistema deve permitir que o usuário informe uma URL original e solicite seu encurtamento. Após o cadastro, deve exibir a mensagem _"Link cadastrado com sucesso! Código: {código}"_, limpar o campo e atualizar a listagem e a visualização da tabela.

**RF02 — Validar a URL informada**
Antes de cadastrar, o sistema deve:

- rejeitar URL vazia (_"Informe uma URL."_);
- rejeitar texto que não seja uma URL válida (_"Informe uma URL válida."_);
- aceitar somente os protocolos `http:` e `https:` (_"A URL deve utilizar HTTP ou HTTPS."_);
- remover espaços nas extremidades e armazenar a URL em formato normalizado.

**RF03 — Gerar código curto único**
Para cada link cadastrado, o sistema deve gerar um código curto alfanumérico de até 6 caracteres (letras minúsculas e dígitos) e garantir que ele seja único na tabela. O código é a chave do registro na Tabela Hash.

**RF04 — Listar links cadastrados**
O sistema deve exibir todos os links armazenados com código curto, URL original, data e hora de criação e quantidade de acessos, além do total de registros. Quando não houver links, deve exibir _"Nenhum link cadastrado até o momento."_.

**RF05 — Consultar link pelo código**
O sistema deve permitir pesquisar um link pelo código curto. Se encontrado, exibe o código e a URL original com a mensagem _"Link encontrado com sucesso!"_; caso contrário, exibe _"Link não encontrado."_. Código vazio deve ser rejeitado (_"Informe o código do link."_).

**RF06 — Remover link**
O sistema deve permitir remover um link pelo formulário **"Remover link"** ou pelo botão **"Remover"** na listagem, exibindo _"O link {código} foi removido com sucesso!"_ e atualizando a listagem e a visualização. Se o link removido estiver sendo exibido na consulta, o resultado deve ser limpo com o aviso _"O link pesquisado foi removido."_.

**RF07 — Copiar endereço curto**
O sistema deve permitir copiar para a área de transferência o endereço completo do link curto (`{endereço do site}/{código}`), informando o sucesso ou a falha da cópia.

### 2.2. Redirecionamento

**RF08 — Redirecionar pelo código curto**
Ao acessar `/{código}`, o sistema deve redirecionar o visitante para a URL original (HTTP 307). Se o código não existir, deve responder _"Link não encontrado."_ com status 404.

**RF09 — Contabilizar acessos**
A cada redirecionamento bem-sucedido, o sistema deve incrementar em 1 a quantidade de acessos do link, atualizando o valor do nó existente na tabela.

### 2.3. Visualização da Tabela Hash

**RF10 — Exibir os 32 buckets**
O sistema deve exibir todos os buckets da tabela, identificados pelos índices 00 a 31, diferenciando buckets vazios, buckets com um único nó e buckets com colisão.

**RF11 — Exibir as listas encadeadas**
Para cada bucket, o sistema deve mostrar a lista encadeada de nós na ordem de ligação (`[índice] → nó → nó → null`), com a chave e o domínio da URL em cada nó, e indicar o tamanho da cadeia nos buckets com colisão.

**RF12 — Exibir métricas de ocupação**
O sistema deve exibir:

- total de elementos;
- fator de carga (α = n / 32);
- buckets ocupados, vazios e com colisão;
- tamanho da maior cadeia e o(s) bucket(s) onde ela ocorre.

**RF13 — Indicar a última operação**
Após cada inserção ou remoção, o sistema deve descrever a operação realizada, informando a chave, o bucket e o efeito na cadeia, e destacar temporariamente o nó inserido ou removido.

**RF14 — Atualizar a visualização em tempo real**
A visualização deve ser atualizada imediatamente após cada operação e consultar o servidor a cada 3 segundos enquanto a aba estiver visível.

**RF15 — Filtrar buckets ocupados**
O sistema deve permitir alternar entre exibir todos os 32 buckets ou apenas os buckets ocupados.

### 2.4. API HTTP

**RF16 — Disponibilizar API de links**
O sistema deve oferecer os seguintes endpoints:

| Método e rota                                  | Função                               | Respostas                                              |
| ---------------------------------------------- | ------------------------------------ | ------------------------------------------------------ |
| `GET /api/links`                               | Lista os links e o estado da tabela. | 200                                                    |
| `GET /api/links?code={código}`                 | Consulta um link pelo código.        | 200 encontrado · 400 código vazio · 404 não encontrado |
| `POST /api/links` com corpo `{ "url": "..." }` | Cadastra um link.                    | 201 criado · 400 URL ausente ou inválida               |
| `DELETE /api/links?code={código}`              | Remove um link.                      | 200 removido · 400 código vazio · 404 não encontrado   |
| `GET /{código}`                                | Redireciona para a URL original.     | 307 redirecionamento · 404 não encontrado              |

### 2.5. Operações da estrutura de dados

**RF17 — Inserir e atualizar (`insert`)**
A tabela deve inserir um novo par chave/valor no final da lista do bucket calculado. Se a chave já existir, deve atualizar o valor sem alterar a quantidade de elementos.

**RF18 — Buscar (`get`)**
A tabela deve localizar um valor pela chave, percorrendo a lista do bucket correspondente, e retornar `undefined` quando a chave não existir.

**RF19 — Remover (`remove`)**
A tabela deve remover o nó da chave informada no início, no meio ou no fim da lista, retornando `true` se removeu ou `false` se a chave não existia.

**RF20 — Informar tamanho (`size` e `isEmpty`)**
A tabela deve informar a quantidade de elementos armazenados e se está vazia.

**RF21 — Gerar relatórios da estrutura**
A tabela deve fornecer:

- `getStructureReport()`: índice e chaves de cada bucket, na ordem da lista encadeada;
- `getOccupancyReport()`: capacidade, total de elementos, buckets ocupados e vazios, maior cadeia, fator de carga e tamanho de cada bucket.

---

## 3. Requisitos Não Funcionais

### 3.1. Linguagem e tecnologias

**RNF01 — Linguagem**
O sistema deve ser desenvolvido em **TypeScript** com modo estrito habilitado.

**RNF02 — Plataforma e bibliotecas**
O sistema deve utilizar **Next.js 16**, **React 19** e **Tailwind CSS 4**, executando sobre **Node.js**, com dependências gerenciadas pelo **npm**.

### 3.2. Estrutura de dados

**RNF03 — Implementação própria**
A Tabela Hash e os nós da lista encadeada devem ser implementados manualmente, sem usar `Map`, `Set` ou objetos nativos para o armazenamento da tabela.

**RNF04 — Capacidade fixa**
A tabela deve ter **32 buckets** fixos, sem redimensionamento.

**RNF05 — Função hash**
O índice deve ser calculado pela função **djb2**, com inteiro sem sinal de 32 bits, seguida do resto da divisão por 32, produzindo índices entre 0 e 31.

**RNF06 — Tratamento de colisões**
As colisões devem ser tratadas por **encadeamento separado**, com listas simplesmente encadeadas.

### 3.3. Desempenho

**RNF07 — Complexidade das operações**
Inserção, busca e remoção devem ter custo médio **O(1)** e, no pior caso, **O(n)**. Os relatórios da estrutura devem ter custo **O(m + n)**.

**RNF08 — Atualização da interface**
A consulta periódica ao servidor deve ocorrer no máximo a cada 3 segundos, ser suspensa com a aba oculta e ignorar o cache.

### 3.4. Usabilidade

**RNF09 — Idioma**
Todos os textos e mensagens da interface devem estar em **português**.

**RNF10 — Retorno das operações**
Toda operação deve exibir mensagem de sucesso ou de erro na própria seção onde foi realizada.

**RNF11 — Estado de carregamento**
Durante uma operação, o botão correspondente deve ficar desabilitado e indicar o andamento (_"Cadastrando..."_, _"Pesquisando..."_, _"Removendo..."_).

**RNF12 — Clareza da visualização**
A visualização da tabela deve usar cores distintas para bucket vazio, nó cabeça, nó em colisão, nó inserido e nó removido, com legenda e exibição da fórmula `índice = djb2(chave) % 32`.

**RNF13 — Responsividade**
A interface deve se adaptar a telas de computador, projetor e celular.

**RNF14 — Acessibilidade**
Os campos devem ter rótulos acessíveis, e as mensagens de retorno e a descrição da última operação devem ser anunciadas por leitores de tela.

### 3.5. Tratamento de erros e validação

**RNF15 — Validação de entradas**

- URLs: obrigatórias, válidas e com protocolo HTTP ou HTTPS.
- Códigos: não podem ser vazios nem compostos apenas por espaços.
- Na Tabela Hash, `insert`, `get` e `remove` devem lançar erro para chave vazia (_"A chave informada não pode estar vazia."_), e `insert` deve lançar erro para valor inválido (_"O valor informado é inválido."_).

**RNF16 — Respostas de erro padronizadas**
Erros da API devem retornar status 400 para entrada inválida e 404 para registro inexistente, com corpo JSON `{ "error": "mensagem" }`.

**RNF17 — Falhas na interface**
Falhas de comunicação com o servidor (_"Não foi possível consultar os links."_) ou na cópia para a área de transferência (_"Não foi possível copiar automaticamente o endereço."_) devem ser informadas ao usuário sem travar a aplicação.

### 3.6. Armazenamento

**RNF18 — Armazenamento em memória**
Os registros devem ser mantidos em memória, em uma única instância da Tabela Hash, enquanto o servidor estiver em execução.

### 3.7. Portabilidade

**RNF19 — Sistema operacional**
O sistema deve executar em Windows, Linux ou macOS com Node.js, por meio dos comandos `npm install`, `npm run dev`, `npm run build` e `npm run start`.

**RNF20 — Navegador**
A interface deve funcionar em navegadores modernos, sem necessidade de plugins.

### 3.8. Segurança

**RNF21 — Restrição de protocolos**
Somente URLs HTTP e HTTPS podem ser cadastradas e redirecionadas.

### 3.9. Manutenibilidade e testabilidade

**RNF22 — Organização do código**
O código deve separar estrutura de dados, serviço, API e interface em pastas distintas.

**RNF23 — Padronização**
O código deve seguir as regras do **ESLint** e a formatação do **Prettier**.

**RNF24 — Testes automatizados**
O projeto deve conter scripts de teste para a Tabela Hash, a API de links e o serviço de encurtamento.
