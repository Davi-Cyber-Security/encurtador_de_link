/** Nó de uma lista encadeada usada para tratar colisões na HashTable. */
export class HashNode<T> {
  /** Cria um nó com chave, valor e referência para o próximo nó. */
  constructor(
    public key: string,
    public value: T,
    public next: HashNode<T> | null = null,
  ) {}
}
