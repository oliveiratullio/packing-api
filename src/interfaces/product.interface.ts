export interface Product {
  produto_id: string;
  altura: number;
  largura: number;
  comprimento: number;
  volume: number;
}

export interface Box {
  type: number;
  dimensions: {
    height: number;
    width: number;
    length: number;
  };
  volume: number;
  products: Product[];
  remainingSpace: {
    height: number;
    width: number;
    length: number;
  };
}
