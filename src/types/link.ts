/** Dados de um link armazenado pelo encurtador. */
export interface Link {
  /** Endereço original informado pelo usuário. */
  originalUrl: string;
  /** Código curto usado para localizar o endereço original. */
  shortCode: string;
  /** Data em que o link foi criado. */
  createdAt: Date;
  /** Quantidade de acessos registrados para o link. */
  clicks: number;
}
