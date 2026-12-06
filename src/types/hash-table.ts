/** Retrato de um bucket: índice e chaves na ordem da lista encadeada. */
export interface BucketSnapshot {
  index: number;
  keys: string[];
}

/** Métricas de ocupação calculadas por HashTable.getOccupancyReport(). */
export interface OccupancyReport {
  capacity: number;
  totalElements: number;
  occupiedBuckets: number;
  emptyBuckets: number;
  maxChainLength: number;
  loadFactor: number;
  /** Tamanho da cadeia de cada bucket, na ordem dos índices. */
  buckets: number[];
}
