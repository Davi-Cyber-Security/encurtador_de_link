1. README.md
   Copie e cole diretamente no arquivo README.md:

# Projeto N3 – Encurtador de Links com Hash Table

Trabalho Final de Estrutura de Dados I.

**Tema:** Tabela de Espalhamento (Hash Table)  
**Aplicação:** Sistema web de encurtamento de links.

## Equipe

- Davi
- Thiago
- Mateus

## Tecnologias

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Hash Table implementada manualmente (Encadeamento Separado)

## Como rodar o projeto

### 1. Clone o repositório

```bash
git clone <url-do-repositorio>
cd projeto_n3
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Rode o projeto em modo de desenvolvimento

```bash
npm run dev
```

Após executar o comando, acesse [http://localhost:3000](http://localhost:3000) no navegador.

## Outros comandos úteis

| Comando                | Descrição                           |
| ---------------------- | ----------------------------------- |
| `npm run build`        | Gera a build de produção            |
| `npm run start`        | Executa a versão de produção        |
| `npm run lint`         | Verifica problemas de código        |
| `npm run format`       | Formata o código com Prettier       |
| `npm run format:check` | Verifica se o código está formatado |

## Estrutura do projeto

```text
src/
├── lib/
│   ├── data-structures/     # HashTable + HashNode
│   └── services/            # Lógica do encurtador
├── components/
│   ├── ui/
│   └── hash-table/          # Visualização da estrutura
├── types/
└── app/
```

## Observações

- A Hash Table funciona 100% em memória, sem persistência de dados.
- Tamanho inicial da tabela: **32 buckets**.
- Função hash utilizada: **djb2**.
- A resolução de colisões utiliza **Encadeamento Separado (Separate Chaining)**.

2. CONTRIBUTING.md
   Este segundo arquivo contém as regras para todos trabalharem seguindo o mesmo padrão:

# Fluxo de Trabalho da Equipe

Este documento define os padrões de organização, desenvolvimento e colaboração utilizados pela equipe durante o desenvolvimento do projeto.

## 1. Status das Issues (GitHub Projects)

| Status          | Quando usar                                      |
| --------------- | ------------------------------------------------ |
| **Backlog**     | Issue criada, ainda não priorizada.              |
| **Todo**        | Issue escolhida para ser feita em breve.         |
| **In progress** | Você começou a desenvolver essa issue.           |
| **In review**   | Desenvolvimento finalizado e aguardando revisão. |
| **Done**        | Issue finalizada e aprovada.                     |

**Regra importante:** assim que começar a trabalhar em uma issue, altere seu status para `In progress`.

---

## 2. Criando Branches

Sempre crie uma branch a partir da `main` (ou `develop`, caso exista).

### Padrão de nome de branch

```bash
git checkout -b tipo/descricao-curta
```

### Exemplos

```bash
git checkout -b feat/hash-function-djb2
git checkout -b feat/hash-table-insert-get
git checkout -b fix/remove-node-edge-case
git checkout -b docs/readme-inicial
```

---

## 3. Commits (Conventional Commits)

Utilizamos o padrão **Conventional Commits** para manter o histórico de alterações organizado e padronizado.

### Tipos de commits

| Tipo       | Quando usar                                     |
| ---------- | ----------------------------------------------- |
| `feat`     | Adiciona uma nova funcionalidade.               |
| `fix`      | Corrige um bug.                                 |
| `docs`     | Altera ou adiciona documentação.                |
| `style`    | Formatação (espaços, ponto e vírgula, etc.).    |
| `refactor` | Melhora o código sem alterar seu comportamento. |
| `perf`     | Melhora a performance.                          |
| `test`     | Adiciona ou modifica testes.                    |
| `build`    | Altera configurações de build.                  |
| `ci`       | Altera configurações de CI/CD.                  |
| `chore`    | Tarefas gerais de manutenção.                   |
| `revert`   | Desfaz um commit anterior.                      |
| `remove`   | Remove código ou componentes não utilizados.    |

### Exemplos de mensagens

```bash
git commit -m "feat: implementa função hash djb2"
git commit -m "feat: adiciona métodos insert e get na HashTable"
git commit -m "fix: corrige remoção do primeiro nó do bucket"
git commit -m "docs: atualiza README com instruções de execução"
git commit -m "refactor: simplifica percurso da lista encadeada"
git commit -m "remove: remove arquivo de teste temporário"
```

---

## 4. Fechando Issues automaticamente

### Forma recomendada: utilizando o commit

Quando um commit resolver uma issue, utilize uma palavra-chave do GitHub para fechá-la automaticamente:

```bash
git commit -m "feat: implementa função hash djb2 Closes #3"
```

O GitHub fechará a issue automaticamente quando o commit chegar à branch padrão (`main`).

Outras palavras-chave aceitas:

- `Closes #3`
- `Fixes #3`
- `Resolves #3`

### Caso tenha esquecido de utilizar a palavra-chave

Também é possível fechar a issue manualmente pelo GitHub CLI:

```bash
gh issue close 3
```

---

## 5. Fluxo completo de desenvolvimento

Siga esta sequência ao trabalhar em qualquer issue:

1. Escolher uma issue no status `Todo`.
2. Alterar o status para `In progress`.
3. Criar uma branch a partir da `main`:

   ```bash
   git checkout -b feat/nome-da-task
   ```

4. Desenvolver a funcionalidade e realizar commits seguindo o padrão definido.
5. Ao finalizar, abrir um Pull Request (PR) para a `main`.
6. Alterar o status da issue para `In review`.
7. Aguardar a revisão e aprovação do código.
8. Após o merge, a issue será fechada automaticamente caso tenha sido utilizada uma palavra-chave como `Closes #3`.
9. Alterar o status da issue para `Done`.

---

## 6. Regras gerais

- Não desenvolva diretamente na branch `main`.
- Crie uma branch específica para cada issue.
- Mantenha os commits pequenos e descritivos.
- Não envie código sem testar.
- Antes de abrir um Pull Request, verifique se o projeto está funcionando.
- Revise o código antes de solicitar o merge.
- Mantenha o GitHub Projects atualizado.

**Objetivo:** manter o desenvolvimento organizado, facilitar a colaboração e garantir um histórico de alterações claro e compreensível para toda a equipe.
