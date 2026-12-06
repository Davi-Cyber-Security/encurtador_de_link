# Manual do Usuário — LinkHash

|                |                                                    |
| -------------- | -------------------------------------------------- |
| **Sistema**    | LinkHash — Encurtador de Links com Tabela Hash     |
| **Disciplina** | Estrutura de Dados I — Trabalho Final (Projeto N3) |
| **Equipe**     | Davi, Thiago, Mateus e Daniel                      |
| **Versão**     | 1.0 — dezembro de 2026                             |

---

## Sumário

1. [Sobre o sistema](#1-sobre-o-sistema)
2. [O que você precisa ter instalado](#2-o-que-você-precisa-ter-instalado)
3. [Instalação](#3-instalação)
4. [Executando o sistema](#4-executando-o-sistema)
5. [Conhecendo a tela](#5-conhecendo-a-tela)
6. [Encurtar um link](#6-encurtar-um-link)
7. [Usar o link curto (resolver)](#7-usar-o-link-curto-resolver)
8. [Consultar um link](#8-consultar-um-link)
9. [Ver os links cadastrados](#9-ver-os-links-cadastrados)
10. [Remover um link](#10-remover-um-link)
11. [Visualizar a Tabela Hash](#11-visualizar-a-tabela-hash)
12. [Usando pela API](#12-usando-pela-api)
13. [Executando os testes](#13-executando-os-testes)
14. [Mensagens do sistema](#14-mensagens-do-sistema)
15. [Problemas comuns](#15-problemas-comuns)

---

## 1. Sobre o sistema

O **LinkHash** transforma endereços longos em códigos curtos. Por exemplo:

| Endereço original                                       | Link curto                     |
| ------------------------------------------------------- | ------------------------------ |
| `https://www.exemplo.com.br/artigos/estrutura-de-dados` | `http://localhost:3000/xu905v` |

Ao abrir o link curto no navegador, você é levado automaticamente ao endereço original.

Os links são guardados em uma **Tabela Hash** com 32 posições (buckets). A própria tela mostra como os links estão distribuídos nessa tabela e quando dois códigos caem na mesma posição (colisão).

> **Importante:** os links ficam guardados apenas enquanto o sistema estiver em execução. Ao encerrar o servidor, todos os links são apagados.

---

## 2. O que você precisa ter instalado

| Programa                          | Versão           | Onde obter                                                |
| --------------------------------- | ---------------- | --------------------------------------------------------- |
| **Node.js** (já inclui o **npm**) | 20.9 ou superior | [nodejs.org](https://nodejs.org) — baixe a versão **LTS** |
| **Git** (opcional)                | qualquer         | [git-scm.com](https://git-scm.com)                        |
| Navegador                         | atualizado       | Chrome, Edge, Firefox ou Safari                           |

Para conferir se o Node.js e o npm estão instalados, abra um terminal (no Windows: **Prompt de Comando** ou **PowerShell**) e digite:

```bash
node -v
npm -v
```

Se aparecerem números de versão (por exemplo, `v22.11.0` e `10.9.0`), está tudo certo. Se aparecer _"comando não reconhecido"_, instale o Node.js e abra um novo terminal.

---

## 3. Instalação

### 3.1. Baixar o projeto

**Opção A — com Git:**

```bash
git clone https://github.com/Davi-Cyber-Security/encurtador_de_link.git
cd encurtador_de_link
```

**Opção B — sem Git:**

1. Acesse `https://github.com/Davi-Cyber-Security/encurtador_de_link`.
2. Clique em **Code → Download ZIP**.
3. Extraia o arquivo em uma pasta de sua escolha.
4. Abra o terminal dentro da pasta extraída (`encurtador_de_link`).

### 3.2. Instalar as dependências

Dentro da pasta do projeto, execute:

```bash
npm install
```

Aguarde até o comando terminar. Esse passo é necessário apenas na primeira vez (ou quando o arquivo `package.json` mudar).

---

## 4. Executando o sistema

### 4.1. Modo de desenvolvimento

```bash
npm run dev
```

Quando o terminal mostrar uma linha parecida com a abaixo, o sistema está pronto:

```
▲ Next.js 16.4.6 (Turbopack)
- Local:         http://localhost:3000
✓ Ready in 230ms
```

Abra o navegador e acesse **http://localhost:3000**.

Para encerrar o sistema, volte ao terminal e pressione **Ctrl + C**.

### 4.2. Usar outra porta

Se a porta 3000 já estiver ocupada, use outra:

```bash
npm run dev -- -p 3001
```

E acesse **http://localhost:3001**.

### 4.3. Versão de produção

```bash
npm run build
npm run start
```

O primeiro comando prepara a versão otimizada; o segundo a executa em **http://localhost:3000**.

---

## 5. Conhecendo a tela

![Página inicial do LinkHash](imagens/01-pagina-inicial.png)

A página é dividida, de cima para baixo, nas seguintes seções:

| Seção                           | Para que serve                                                    |
| ------------------------------- | ----------------------------------------------------------------- |
| **Encurte seu link**            | Cadastrar um endereço e gerar o código curto.                     |
| **Consultar link**              | Descobrir para qual endereço um código aponta.                    |
| **Remover link**                | Apagar um link pelo código.                                       |
| **Links cadastrados**           | Ver todos os links, copiar o link curto ou remover.               |
| **Estado interno da HashTable** | Ver os 32 buckets, as listas encadeadas, colisões e estatísticas. |

---

## 6. Encurtar um link

1. Na seção **Encurte seu link**, clique no campo de texto.
2. Digite ou cole o endereço completo, começando com `http://` ou `https://`.
   Exemplo: `https://www.exemplo.com.br/artigos/estrutura-de-dados`
3. Clique em **Encurtar link**.
4. Aparece a mensagem verde **"Link cadastrado com sucesso! Código: …"** com o código gerado.

![Link cadastrado com sucesso](imagens/02-cadastro-sucesso.png)

O código tem até 6 caracteres, formados por letras minúsculas e números (exemplo: `xu905v`). O novo link aparece imediatamente na lista **Links cadastrados** e na **Tabela Hash**.

### Se aparecer uma mensagem de erro

![Erro ao cadastrar](imagens/03-cadastro-erro.png)

| Mensagem                             | O que fazer                                                                  |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| _Informe uma URL._                   | O campo está vazio. Digite um endereço.                                      |
| _Informe uma URL válida._            | O texto não é um endereço. Use o formato completo, ex.: `https://site.com`.  |
| _A URL deve utilizar HTTP ou HTTPS._ | O endereço usa outro protocolo (ex.: `ftp://`). Use `http://` ou `https://`. |

---

## 7. Usar o link curto (resolver)

O link curto tem o formato:

```
http://localhost:3000/{código}
```

**Passo a passo:**

1. Na lista **Links cadastrados**, clique em **Copiar link** ao lado do link desejado.
   A mensagem **"Endereço http://localhost:3000/… copiado!"** confirma a cópia.
2. Abra uma nova aba do navegador.
3. Cole o endereço na barra de endereços (**Ctrl + V**) e pressione **Enter**.
4. O navegador abre automaticamente o endereço original.

**Exemplo:**

| Você acessa                    | Você é levado para                                      |
| ------------------------------ | ------------------------------------------------------- |
| `http://localhost:3000/xu905v` | `https://www.exemplo.com.br/artigos/estrutura-de-dados` |

Cada acesso soma **1** ao contador **Acessos** do link, exibido na lista.

Se o código não existir (ou já tiver sido removido), a página mostra **"Link não encontrado."**.

---

## 8. Consultar um link

Use esta função para saber para onde um código aponta, **sem** ser redirecionado.

1. Na seção **Consultar link**, digite o código curto exatamente como foi gerado (letras minúsculas).
2. Clique em **Pesquisar**.
3. O sistema mostra **"Link encontrado com sucesso!"**, o código e a URL original.

![Consulta de link](imagens/04-consulta.png)

Se o código não existir, aparece **"Link não encontrado."**:

![Link não encontrado](imagens/05-consulta-nao-encontrado.png)

---

## 9. Ver os links cadastrados

A seção **Links cadastrados** mostra todos os links guardados e, no canto superior direito, a quantidade total de registros.

![Lista de links cadastrados](imagens/06-lista-links.png)

Para cada link são exibidos:

- **código curto** (em azul);
- **URL original**;
- **data e hora de criação**;
- **quantidade de acessos**.

E dois botões:

| Botão           | Ação                                                      |
| --------------- | --------------------------------------------------------- |
| **Copiar link** | Copia o link curto completo para a área de transferência. |
| **Remover**     | Apaga o link imediatamente.                               |

---

## 10. Remover um link

Há duas formas de remover.

**Pelo formulário:**

1. Na seção **Remover link**, digite o código curto.
2. Clique em **Remover link**.
3. Aparece a mensagem **"O link … foi removido com sucesso!"**.

![Remoção de link](imagens/09-remocao.png)

**Pela lista:**

1. Em **Links cadastrados**, localize o link.
2. Clique em **Remover** ao lado dele.

Após a remoção, o link desaparece da lista e da Tabela Hash, e o link curto deixa de funcionar. Se o código informado não existir, aparece **"Link não encontrado."**.

> **Atenção:** a remoção é imediata e não pede confirmação. Não é possível desfazer.

---

## 11. Visualizar a Tabela Hash

A seção **Estado interno da HashTable**, no fim da página, mostra como os links estão guardados na estrutura de dados. Ela se atualiza sozinha (indicador **● ao vivo**).

![Visualização completa da Tabela Hash](imagens/07-tabela-hash.png)

### 11.1. Indicadores do topo

| Indicador              | Significado                                                                      |
| ---------------------- | -------------------------------------------------------------------------------- |
| **Total de elementos** | Quantidade de links guardados.                                                   |
| **Fator de carga (α)** | Total de elementos dividido por 32. A barra fica amarela acima de 0,75.          |
| **Buckets ocupados**   | Quantos dos 32 buckets têm ao menos um link; abaixo, os vazios e os com colisão. |
| **Maior cadeia**       | Maior quantidade de links em um mesmo bucket e em qual bucket isso ocorre.       |

### 11.2. Como ler os buckets

Cada linha representa um bucket:

```
[08] → zjhq60 → xs6aor → null
```

- **`08`** é a posição do bucket (de 00 a 31), calculada por `índice = djb2(código) % 32`.
- Cada caixa é um **nó** da lista encadeada, com o código e o domínio do link.
- As setas **→** mostram a ligação para o próximo nó.
- **`null`** indica o fim da lista.
- Quando há mais de um nó no mesmo bucket, ocorreu uma **colisão**; o tamanho da cadeia aparece à direita, e a maior cadeia recebe o selo **"maior"**.

**Legenda de cores:**

| Cor                          | Significado                    |
| ---------------------------- | ------------------------------ |
| Cinza                        | Bucket vazio.                  |
| Azul                         | Primeiro nó da lista (cabeça). |
| Amarelo                      | Nó encadeado por colisão.      |
| Verde (piscando)             | Nó que acabou de ser inserido. |
| Vermelho tracejado e riscado | Nó que acabou de ser removido. |

### 11.3. Acompanhar uma inserção

Cadastre um link (seção 6) e observe a tabela. A linha **última operação** descreve o que aconteceu, e o novo nó fica destacado em verde por alguns segundos.

![Inserção com colisão](imagens/08-insercao-destaque.png)

No exemplo acima, o código `l5011w` foi para o bucket **15**, que já tinha o nó `bfxj3m`: o novo nó foi ligado ao **final** da lista, formando uma cadeia de 2 nós.

### 11.4. Acompanhar uma remoção

Remova um link (seção 10). O nó removido aparece riscado em vermelho, na posição que ocupava, e o bucket fica com contorno vermelho por alguns segundos.

![Remoção na cabeça da lista](imagens/10-remocao-destaque.png)

No exemplo acima, `zjhq60` era o primeiro nó do bucket **8**; após a remoção, `xs6aor` passou a ser a cabeça da lista.

### 11.5. Mostrar só os buckets ocupados

Clique em **Só buckets ocupados** (canto superior direito da seção) para esconder os buckets vazios. Clique em **Mostrar todos os buckets** para voltar a ver os 32.

### 11.6. Como provocar colisões

Com 32 buckets, as colisões começam a aparecer com poucos links. Cadastre de 8 a 15 links diferentes e observe os buckets em amarelo.

---

## 12. Usando pela API

Também é possível usar o sistema pela linha de comando. Os exemplos abaixo consideram o sistema rodando em `http://localhost:3000`.

### 12.1. Rotas disponíveis

| Ação                        | Método e endereço                      |
| --------------------------- | -------------------------------------- |
| Listar links e a tabela     | `GET /api/links`                       |
| Consultar um código         | `GET /api/links?code={código}`         |
| Cadastrar um link           | `POST /api/links` com `{ "url": "…" }` |
| Remover um link             | `DELETE /api/links?code={código}`      |
| Ir para o endereço original | `GET /{código}`                        |

### 12.2. Exemplos no Windows (PowerShell)

```powershell
# Cadastrar
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/links `
  -ContentType 'application/json' `
  -Body '{"url":"https://www.exemplo.com.br/noticias"}'

# Consultar
Invoke-RestMethod "http://localhost:3000/api/links?code=9qekx5"

# Remover
Invoke-RestMethod -Method Delete "http://localhost:3000/api/links?code=9qekx5"
```

### 12.3. Exemplos no Linux ou macOS (curl)

```bash
# Cadastrar
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"url":"https://www.exemplo.com.br/noticias"}'

# Consultar
curl "http://localhost:3000/api/links?code=9qekx5"

# Remover
curl -X DELETE "http://localhost:3000/api/links?code=9qekx5"
```

### 12.4. Respostas

**Cadastro (201):**

```json
{
  "link": {
    "originalUrl": "https://www.exemplo.com.br/noticias",
    "shortCode": "9qekx5",
    "createdAt": "2026-12-06T22:33:09.860Z",
    "clicks": 0
  }
}
```

**Remoção (200):**

```json
{ "message": "Link removido com sucesso." }
```

**Erros (400 ou 404):**

```json
{ "error": "Link não encontrado." }
```

**Listagem (200)** — trecho do estado da tabela:

```json
{
  "occupancy": {
    "capacity": 32,
    "totalElements": 9,
    "occupiedBuckets": 8,
    "emptyBuckets": 24,
    "maxChainLength": 2,
    "loadFactor": 0.28125
  },
  "size": 9
}
```

---

## 13. Executando os testes

Com o terminal na pasta do projeto:

**Teste da Tabela Hash** (inserção, busca, colisões, atualização, validação e remoção):

```bash
npx tsc scripts/test-hash-table.ts --module commonjs --target es2017 --skipLibCheck --outDir .next/hash-tests
node .next/hash-tests/scripts/test-hash-table.js
```

**Teste da API** (cadastro, consulta e remoção):

```bash
npx tsc scripts/test-links-api.ts --module commonjs --target es2017 --skipLibCheck --outDir .next/api-tests
node .next/api-tests/scripts/test-links-api.js
```

No teste da Tabela Hash, cada verificação aprovada aparece como `OK:`. Ao final, o terminal exibe **"--- TODOS OS TESTES FORAM CONCLUÍDOS ---"** (Tabela Hash) ou **"Testes da API de links concluídos."** (API). Se algo falhar, a linha começa com `FALHOU:` ou é exibido um erro.

---

## 14. Mensagens do sistema

| Mensagem                                            | Onde aparece                     | Significado                                        |
| --------------------------------------------------- | -------------------------------- | -------------------------------------------------- |
| Link cadastrado com sucesso! Código: …              | Encurte seu link                 | O link foi criado.                                 |
| Informe uma URL.                                    | Encurte seu link                 | O campo está vazio.                                |
| Informe uma URL válida.                             | Encurte seu link                 | O texto digitado não é um endereço válido.         |
| A URL deve utilizar HTTP ou HTTPS.                  | Encurte seu link                 | O endereço não começa com `http://` ou `https://`. |
| Link encontrado com sucesso!                        | Consultar link                   | O código existe.                                   |
| Link não encontrado.                                | Consultar / Remover / link curto | O código não existe ou já foi removido.            |
| Informe o código do link.                           | Consultar / Remover              | O campo de código está vazio.                      |
| O link … foi removido com sucesso!                  | Remover / Lista                  | O link foi apagado.                                |
| O link pesquisado foi removido.                     | Consultar link                   | O link exibido na consulta acabou de ser apagado.  |
| Endereço … copiado!                                 | Links cadastrados                | O link curto foi copiado.                          |
| Não foi possível copiar automaticamente o endereço. | Links cadastrados                | O navegador bloqueou a cópia.                      |
| Não foi possível consultar os links.                | Topo da página                   | O servidor não respondeu.                          |

---

## 15. Problemas comuns

| Problema                                                  | Solução                                                                                           |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `node` ou `npm` não é reconhecido como comando            | Instale o Node.js (seção 2) e abra um **novo** terminal.                                          |
| Erro ao executar `npm run dev` logo após baixar o projeto | Execute `npm install` antes (seção 3.2).                                                          |
| A porta 3000 já está em uso                               | Use `npm run dev -- -p 3001` e acesse `http://localhost:3001`.                                    |
| A página não abre                                         | Verifique se o terminal com `npm run dev` continua aberto e sem erros.                            |
| Os links sumiram                                          | O servidor foi reiniciado. Os links ficam apenas na memória e precisam ser cadastrados novamente. |
| "Não foi possível consultar os links."                    | O servidor foi encerrado. Inicie novamente com `npm run dev` e recarregue a página (**F5**).      |
| "Link não encontrado." para um código que existe          | Confira se o código foi digitado exatamente igual, em letras minúsculas e sem espaços extras.     |
| O botão **Copiar link** não copia                         | Acesse pelo endereço `http://localhost:…` ou copie o código manualmente da lista.                 |
| Nenhuma colisão aparece na tabela                         | Cadastre mais links (seção 11.6).                                                                 |
