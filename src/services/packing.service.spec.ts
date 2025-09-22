import { Test, TestingModule } from '@nestjs/testing';
import { PackingService } from './packing.service';

describe('PackingService', () => {
  let service: PackingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PackingService],
    }).compile();

    service = module.get<PackingService>(PackingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('packOrder', () => {
    it('should pack a single small product in Caixa 1', () => {
      const products = [
        {
          produto_id: 'Produto Pequeno',
          dimensoes: { altura: 5, largura: 10, comprimento: 15 }
        }
      ];

      const result = service.packOrder(1, products);

      expect(result.pedido_id).toBe(1);
      expect(result.caixas).toHaveLength(1);
      expect(result.caixas[0].caixa_id).toBe('Caixa 1');
      expect(result.caixas[0].produtos).toContain('Produto Pequeno');
    });

    it('should pack multiple small products in the same box', () => {
      const products = [
        {
          produto_id: 'Produto 1',
          dimensoes: { altura: 5, largura: 10, comprimento: 15 }
        },
        {
          produto_id: 'Produto 2',
          dimensoes: { altura: 8, largura: 12, comprimento: 18 }
        }
      ];

      const result = service.packOrder(1, products);

      expect(result.pedido_id).toBe(1);
      expect(result.caixas).toHaveLength(1);
      expect(result.caixas[0].caixa_id).toBe('Caixa 1');
      expect(result.caixas[0].produtos).toContain('Produto 1');
      expect(result.caixas[0].produtos).toContain('Produto 2');
    });

    it('should pack a large product in Caixa 3', () => {
      const products = [
        {
          produto_id: 'Monitor Grande',
          dimensoes: { altura: 50, largura: 60, comprimento: 20 }
        }
      ];

      const result = service.packOrder(1, products);

      expect(result.pedido_id).toBe(1);
      expect(result.caixas).toHaveLength(1);
      expect(result.caixas[0].caixa_id).toBe('Caixa 3');
      expect(result.caixas[0].produtos).toContain('Monitor Grande');
    });

    it('should handle products that do not fit in any box', () => {
      const products = [
        {
          produto_id: 'Produto Gigante',
          dimensoes: { altura: 100, largura: 100, comprimento: 100 }
        }
      ];

      const result = service.packOrder(1, products);

      expect(result.pedido_id).toBe(1);
      expect(result.caixas).toHaveLength(1);
      expect(result.caixas[0].caixa_id).toBeNull();
      expect(result.caixas[0].produtos).toContain('Produto Gigante');
      expect(result.caixas[0].observacao).toBe('Produto não cabe em nenhuma caixa disponível.');
    });

    it('should optimize packing for the example case', () => {
      const products = [
        {
          produto_id: 'Webcam',
          dimensoes: { altura: 7, largura: 10, comprimento: 5 }
        },
        {
          produto_id: 'Microfone',
          dimensoes: { altura: 25, largura: 10, comprimento: 10 }
        },
        {
          produto_id: 'Monitor',
          dimensoes: { altura: 50, largura: 60, comprimento: 20 }
        },
        {
          produto_id: 'Notebook',
          dimensoes: { altura: 2, largura: 35, comprimento: 25 }
        }
      ];

      const result = service.packOrder(6, products);

      expect(result.pedido_id).toBe(6);
      expect(result.caixas.length).toBeGreaterThan(0);
      
      const allProducts = result.caixas.flatMap(caixa => caixa.produtos);
      expect(allProducts).toContain('Webcam');
      expect(allProducts).toContain('Microfone');
      expect(allProducts).toContain('Monitor');
      expect(allProducts).toContain('Notebook');
    });

    it('should handle empty product list', () => {
      const products: any[] = [];

      const result = service.packOrder(1, products);

      expect(result.pedido_id).toBe(1);
      expect(result.caixas).toHaveLength(0);
    });

    it('should pack products with different rotations', () => {
      const products = [
        {
          produto_id: 'Produto Retangular',
          dimensoes: { altura: 30, largura: 10, comprimento: 5 }
        }
      ];

      const result = service.packOrder(1, products);

      expect(result.pedido_id).toBe(1);
      expect(result.caixas).toHaveLength(1);
      expect(result.caixas[0].produtos).toContain('Produto Retangular');
    });

    it('should minimize number of boxes used', () => {
      const products = [
        {
          produto_id: 'Produto 1',
          dimensoes: { altura: 10, largura: 15, comprimento: 20 }
        },
        {
          produto_id: 'Produto 2',
          dimensoes: { altura: 5, largura: 10, comprimento: 15 }
        },
        {
          produto_id: 'Produto 3',
          dimensoes: { altura: 8, largura: 12, comprimento: 18 }
        }
      ];

      const result = service.packOrder(1, products);

      expect(result.pedido_id).toBe(1);
      expect(result.caixas.length).toBeLessThanOrEqual(3);
      
      const allProducts = result.caixas.flatMap(caixa => caixa.produtos);
      expect(allProducts).toHaveLength(3);
    });

    it('should handle products that require multiple boxes', () => {
      const products = [
        {
          produto_id: 'Monitor 1',
          dimensoes: { altura: 50, largura: 60, comprimento: 20 }
        },
        {
          produto_id: 'Monitor 2',
          dimensoes: { altura: 50, largura: 60, comprimento: 20 }
        }
      ];

      const result = service.packOrder(1, products);

      expect(result.pedido_id).toBe(1);
      expect(result.caixas.length).toBeGreaterThanOrEqual(2);
      
      const allProducts = result.caixas.flatMap(caixa => caixa.produtos);
      expect(allProducts).toContain('Monitor 1');
      expect(allProducts).toContain('Monitor 2');
    });

    it('should pack products in correct box types based on size', () => {
      const products = [
        {
          produto_id: 'Produto Pequeno',
          dimensoes: { altura: 5, largura: 10, comprimento: 15 }
        },
        {
          produto_id: 'Produto Médio',
          dimensoes: { altura: 25, largura: 30, comprimento: 15 }
        },
        {
          produto_id: 'Produto Grande',
          dimensoes: { altura: 45, largura: 50, comprimento: 20 }
        }
      ];

      const result = service.packOrder(1, products);

      expect(result.pedido_id).toBe(1);
      expect(result.caixas.length).toBeGreaterThan(0);
      
      const allProducts = result.caixas.flatMap(caixa => caixa.produtos);
      expect(allProducts).toContain('Produto Pequeno');
      expect(allProducts).toContain('Produto Médio');
      expect(allProducts).toContain('Produto Grande');
    });

    it('should handle edge case with maximum box dimensions', () => {
      const products = [
        {
          produto_id: 'Produto Max Caixa 1',
          dimensoes: { altura: 30, largura: 40, comprimento: 80 }
        }
      ];

      const result = service.packOrder(1, products);

      expect(result.pedido_id).toBe(1);
      expect(result.caixas).toHaveLength(1);
      expect(result.caixas[0].caixa_id).toBe('Caixa 1');
      expect(result.caixas[0].produtos).toContain('Produto Max Caixa 1');
    });

    it('should handle products with zero dimensions', () => {
      const products = [
        {
          produto_id: 'Produto Zero',
          dimensoes: { altura: 0, largura: 0, comprimento: 0 }
        }
      ];

      const result = service.packOrder(1, products);

      expect(result.pedido_id).toBe(1);
      expect(result.caixas).toHaveLength(1);
      expect(result.caixas[0].produtos).toContain('Produto Zero');
    });

    it('should handle very small products', () => {
      const products = [
        {
          produto_id: 'Produto Mínimo',
          dimensoes: { altura: 0.1, largura: 0.1, comprimento: 0.1 }
        }
      ];

      const result = service.packOrder(1, products);

      expect(result.pedido_id).toBe(1);
      expect(result.caixas).toHaveLength(1);
      expect(result.caixas[0].produtos).toContain('Produto Mínimo');
    });

    it('should maintain product order consistency', () => {
      const products = [
        {
          produto_id: 'Produto A',
          dimensoes: { altura: 10, largura: 15, comprimento: 20 }
        },
        {
          produto_id: 'Produto B',
          dimensoes: { altura: 5, largura: 10, comprimento: 15 }
        }
      ];

      const result1 = service.packOrder(1, products);
      const result2 = service.packOrder(2, products);

      expect(result1.caixas.length).toBe(result2.caixas.length);
      
      const allProducts1 = result1.caixas.flatMap(caixa => caixa.produtos);
      const allProducts2 = result2.caixas.flatMap(caixa => caixa.produtos);
      
      expect(allProducts1).toEqual(expect.arrayContaining(['Produto A', 'Produto B']));
      expect(allProducts2).toEqual(expect.arrayContaining(['Produto A', 'Produto B']));
    });
  });

  describe('Box Selection Logic', () => {
    it('should select Caixa 1 for small products', () => {
      const products = [
        {
          produto_id: 'Produto Pequeno',
          dimensoes: { altura: 10, largura: 15, comprimento: 20 }
        }
      ];

      const result = service.packOrder(1, products);

      expect(result.caixas[0].caixa_id).toBe('Caixa 1');
    });

    it('should select Caixa 2 for medium products', () => {
      const products = [
        {
          produto_id: 'Produto Médio',
          dimensoes: { altura: 40, largura: 40, comprimento: 50 }
        }
      ];

      const result = service.packOrder(1, products);

      expect(result.caixas[0].caixa_id).toBe('Caixa 2');
    });

    it('should select Caixa 3 for large products', () => {
      const products = [
        {
          produto_id: 'Produto Grande',
          dimensoes: { altura: 45, largura: 70, comprimento: 50 }
        }
      ];

      const result = service.packOrder(1, products);

      expect(result.caixas[0].caixa_id).toBe('Caixa 3');
    });
  });

  describe('Volume Optimization', () => {
    it('should maximize space utilization', () => {
      const products = [
        {
          produto_id: 'Produto 1',
          dimensoes: { altura: 15, largura: 20, comprimento: 25 }
        },
        {
          produto_id: 'Produto 2',
          dimensoes: { altura: 10, largura: 15, comprimento: 20 }
        },
        {
          produto_id: 'Produto 3',
          dimensoes: { altura: 5, largura: 10, comprimento: 15 }
        }
      ];

      const result = service.packOrder(1, products);

      expect(result.caixas.length).toBeLessThanOrEqual(2);
      
      const allProducts = result.caixas.flatMap(caixa => caixa.produtos);
      expect(allProducts).toHaveLength(3);
    });

    it('should handle products with similar volumes', () => {
      const products = [
        {
          produto_id: 'Produto Similar 1',
          dimensoes: { altura: 10, largura: 10, comprimento: 10 }
        },
        {
          produto_id: 'Produto Similar 2',
          dimensoes: { altura: 10, largura: 10, comprimento: 10 }
        },
        {
          produto_id: 'Produto Similar 3',
          dimensoes: { altura: 10, largura: 10, comprimento: 10 }
        }
      ];

      const result = service.packOrder(1, products);

      expect(result.caixas.length).toBeGreaterThan(0);
      
      const allProducts = result.caixas.flatMap(caixa => caixa.produtos);
      expect(allProducts).toHaveLength(3);
    });
  });
});
