import { HashNode } from './HashNode';
import type { Link } from '../../types/link';

/**
 * Tabela Hash com 32 buckets e tratamento de colisões
 * por encadeamento separado (Separate Chaining).
 */
export class HashTable {
  private readonly capacity = 32;

  private readonly buckets: Array<HashNode<Link> | null> = Array.from(
    { length: this.capacity },
    () => null
  );

  private count = 0;

  /**
   * Calcula o hash da chave utilizando o algoritmo djb2.
   */
  private hash(key: string): number {
    let hashValue = 5381;

    for (let i = 0; i < key.length; i++) {
      hashValue = (hashValue * 33 + key.charCodeAt(i)) >>> 0;
    }

    return hashValue;
  }

  /**
   * Converte o hash em um índice entre 0 e 31.
   */
  private getIndex(key: string): number {
    return this.hash(key) % this.capacity;
  }

  /**
   * Verifica se a chave informada é válida.
   */
  private validateKey(key: string): void {
    if (typeof key !== 'string' || key.trim().length === 0) {
      throw new Error('A chave informada não pode estar vazia.');
    }
  }

  /**
   * Insere um novo registro na tabela.
   * Se a chave já existir, atualiza seu valor.
   */
  insert(key: string, value: Link): void {
    this.validateKey(key);

    if (!value || typeof value !== 'object') {
      throw new Error('O valor informado é inválido.');
    }

    const index = this.getIndex(key);
    let current = this.buckets[index];

    let previous: HashNode<Link> | null = null;

    while (current !== null) {
      if (current.key === key) {
        current.value = value;
        return;
      }

      previous = current;
      current = current.next;
    }

    const newNode = new HashNode(key, value);

    if (previous === null) {
      this.buckets[index] = newNode;
    } else {
      previous.next = newNode;
    }

    this.count++;
  }

  /**
   * Busca um registro pela chave.
   * Retorna undefined quando não encontra.
   */
  get(key: string): Link | undefined {
    this.validateKey(key);

    const index = this.getIndex(key);
    let current = this.buckets[index];

    while (current !== null) {
      if (current.key === key) {
        return current.value;
      }

      current = current.next;
    }

    return undefined;
  }

  /**
   * Remove um registro da tabela.
   * Retorna true se removeu e false se não encontrou.
   */
  remove(key: string): boolean {
    this.validateKey(key);

    const index = this.getIndex(key);
    let current = this.buckets[index];
    let previous: HashNode<Link> | null = null;

    while (current !== null) {
      if (current.key === key) {
        // Se for o primeiro nó da lista.
        if (previous === null) {
          this.buckets[index] = current.next;
        } else {
          // Se estiver no meio ou no final da lista.
          previous.next = current.next;
        }

        this.count--;
        return true;
      }

      previous = current;
      current = current.next;
    }

    return false;
  }

  /**
   * Retorna a estrutura de cada bucket e suas respectivas chaves.
   * Permite visualizar os elementos e as colisões na tabela.
   */
  getStructureReport(): Array<{ index: number; keys: string[] }> {
    const report: Array<{ index: number; keys: string[] }> = [];

    for (let i = 0; i < this.capacity; i++) {
      const keys: string[] = [];
      let current = this.buckets[i];

      while (current !== null) {
        keys.push(current.key);
        current = current.next;
      }

      report.push({ index: i, keys });
    }

    return report;
  }

  
  /**
   * Retorna um relatório completo da ocupação da HashTable.
   */
  getOccupancyReport(): {
    capacity: number;
    totalElements: number;
    occupiedBuckets: number;
    emptyBuckets: number;
    maxChainLength: number;
    loadFactor: number;
    buckets: number[];
  } {
    const buckets: number[] = [];

    let totalElements = 0;
    let occupiedBuckets = 0;
    let maxChainLength = 0;

    for (let i = 0; i < this.capacity; i++) {
      let current = this.buckets[i];
      let bucketCount = 0;

      while (current !== null) {
        bucketCount++;
        current = current.next;
      }

      buckets.push(bucketCount);
      totalElements += bucketCount;

      if (bucketCount > 0) {
        occupiedBuckets++;
      }

      if (bucketCount > maxChainLength) {
        maxChainLength = bucketCount;
      }
    }

    const emptyBuckets = this.capacity - occupiedBuckets;
    const loadFactor = totalElements / this.capacity;

    return {
      capacity: this.capacity,
      totalElements,
      occupiedBuckets,
      emptyBuckets,
      maxChainLength,
      loadFactor,
      buckets,
    };
  }


  /**
   * Retorna a quantidade total de registros.
   */
  size(): number {
    return this.count;
  }

  /**
   * Informa se a tabela está vazia.
   */
  isEmpty(): boolean {
    return this.count === 0;
  }
}
