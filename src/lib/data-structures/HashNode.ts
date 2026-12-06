export class HashNode<T> {
  constructor(
    public key: string,
    public value: T,
    public next: HashNode<T> | null = null
  ) {}
}
