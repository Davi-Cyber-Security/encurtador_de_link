import { HashNode } from './HashNode';
import type { Link } from '../../types/link';

export class HashTable {
  private readonly capacity = 32;

  private readonly buckets: Array<HashNode<Link> | null> = Array.from(
    { length: this.capacity },
    () => null
  );

  private count = 0;

  private hash(key: string): number {
    let hashValue = 5381;

    for (let i = 0; i < key.length; i++) {
      hashValue = (hashValue * 33 + key.charCodeAt(i)) >>> 0;
    }

    return hashValue;
  }

  private getIndex(key: string): number {
    return this.hash(key) % this.capacity;
  }

  private validateKey(key: string): void {
    if (typeof key !== 'string' || key.trim().length === 0) {
      throw new Error('A chave informada não pode estar vazia.');
    }
  }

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

  remove(key: string): boolean {
    this.validateKey(key);

    const index = this.getIndex(key);
    let current = this.buckets[index];
    let previous: HashNode<Link> | null = null;

    while (current !== null) {
      if (current.key === key) {
        if (previous === null) {
          this.buckets[index] = current.next;
        } else {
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

  getOccupancyReport(): number[] {
    const report: number[] = [];

    for (let i = 0; i < this.capacity; i++) {
      let current = this.buckets[i];
      let bucketCount = 0;

      while (current !== null) {
        bucketCount++;
        current = current.next;
      }

      report.push(bucketCount);
    }

    return report;
  }

  size(): number {
    return this.count;
  }

  isEmpty(): boolean {
    return this.count === 0;
  }
}
