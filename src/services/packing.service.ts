import { Injectable } from '@nestjs/common';
import { Product, Box } from '../interfaces/product.interface';
import { PackingResultDto } from '../dto/packing-response.dto';

@Injectable()
export class PackingService {
  private readonly availableBoxes = [
    { type: 1, dimensions: { height: 30, width: 40, length: 80 } },
    { type: 2, dimensions: { height: 50, width: 50, length: 40 } },
    { type: 3, dimensions: { height: 50, width: 80, length: 60 } },
  ];

  private calculateVolume(height: number, width: number, length: number): number {
    return height * width * length;
  }

  private canFitProduct(product: Product, box: Box): boolean {
    const { altura, largura, comprimento } = product;
    const { height: boxHeight, width: boxWidth, length: boxLength } = box.remainingSpace;

    // Testa todas as possíveis rotações do produto
    const rotations = [
      { h: altura, w: largura, l: comprimento },
      { h: altura, w: comprimento, l: largura },
      { h: largura, w: altura, l: comprimento },
      { h: largura, w: comprimento, l: altura },
      { h: comprimento, w: altura, l: largura },
      { h: comprimento, w: largura, l: altura },
    ];

    return rotations.some(
      (rotation) =>
        rotation.h <= boxHeight &&
        rotation.w <= boxWidth &&
        rotation.l <= boxLength,
    );
  }

  private canFitMultipleProducts(products: Product[], box: Box): boolean {
    // Cria uma cópia da caixa para testar
    const testBox = {
      ...box,
      products: [...box.products],
      remainingSpace: { ...box.remainingSpace }
    };

    for (const product of products) {
      if (!this.canFitProduct(product, testBox)) {
        return false;
      }
      // Simula adicionar o produto para testar o próximo
      this.addProductToBox(product, testBox);
    }

    return true;
  }

  private addProductToBox(product: Product, box: Box): void {
    const { altura, largura, comprimento, produto_id } = product;
    const { height: boxHeight, width: boxWidth, length: boxLength } = box.remainingSpace;

    // Encontra a melhor rotação que cabe na caixa
    const rotations = [
      { h: altura, w: largura, l: comprimento },
      { h: altura, w: comprimento, l: largura },
      { h: largura, w: altura, l: comprimento },
      { h: largura, w: comprimento, l: altura },
      { h: comprimento, w: altura, l: largura },
      { h: comprimento, w: largura, l: altura },
    ];

    const bestRotation = rotations.find(
      (rotation) =>
        rotation.h <= boxHeight &&
        rotation.w <= boxWidth &&
        rotation.l <= boxLength,
    );

    if (bestRotation) {
      // Adiciona o produto com a melhor rotação
      box.products.push({
        produto_id,
        altura: bestRotation.h,
        largura: bestRotation.w,
        comprimento: bestRotation.l,
        volume: bestRotation.h * bestRotation.w * bestRotation.l,
      });

      // Atualiza o espaço restante corretamente
      // Assume que o produto é colocado no canto inferior esquerdo
      box.remainingSpace = {
        height: Math.max(0, boxHeight - bestRotation.h),
        width: Math.max(0, boxWidth - bestRotation.w),
        length: Math.max(0, boxLength - bestRotation.l),
      };
    }
  }

  private createEmptyBox(boxType: number): Box {
    const boxConfig = this.availableBoxes.find((box) => box.type === boxType);
    if (!boxConfig) {
      throw new Error(`Tipo de caixa ${boxType} não encontrado`);
    }

    return {
      type: boxType,
      dimensions: { ...boxConfig.dimensions },
      volume: this.calculateVolume(
        boxConfig.dimensions.height,
        boxConfig.dimensions.width,
        boxConfig.dimensions.length,
      ),
      products: [],
      remainingSpace: { ...boxConfig.dimensions },
    };
  }


  private packProducts(products: Product[]): Box[] {
    // Ordena produtos por volume (decrescente)
    const sortedProducts = [...products].sort((a, b) => b.volume - a.volume);
    
    // Tenta diferentes estratégias e escolhe a melhor
    const strategies = [
      () => this.packWithFirstFitDecreasing(sortedProducts),
      () => this.packWithBestFitDecreasing(sortedProducts),
      () => this.packWithOptimizedCombinations(sortedProducts),
    ];

    let bestSolution = strategies[0]();
    let bestScore = this.calculatePackingScore(bestSolution);

    for (let i = 1; i < strategies.length; i++) {
      try {
        const solution = strategies[i]();
        const score = this.calculatePackingScore(solution);
        
        if (score > bestScore) {
          bestSolution = solution;
          bestScore = score;
        }
      } catch (error) {
        // Se uma estratégia falhar, continua com as outras
        continue;
      }
    }

    return bestSolution;
  }

  private packWithFirstFitDecreasing(products: Product[]): Box[] {
    const boxes: Box[] = [];

    for (const product of products) {
      let placed = false;

      // Tenta colocar o produto em uma caixa existente
      for (const box of boxes) {
        if (this.canFitProduct(product, box)) {
          this.addProductToBox(product, box);
          placed = true;
          break;
        }
      }

      // Se não conseguiu colocar em nenhuma caixa existente, cria uma nova
      if (!placed) {
        const newBox = this.createOptimalBox(product);
        if (newBox) {
          this.addProductToBox(product, newBox);
          boxes.push(newBox);
          placed = true;
        }
      }

      if (!placed) {
        throw new Error(
          `Produto ${product.produto_id} com dimensões ${product.altura}x${product.largura}x${product.comprimento} é muito grande para qualquer caixa disponível`,
        );
      }
    }

    return boxes;
  }

  private packWithBestFitDecreasing(products: Product[]): Box[] {
    const boxes: Box[] = [];

    for (const product of products) {
      let bestBox: Box | null = null;
      let bestFit = Infinity;

      // Encontra a caixa existente com melhor aproveitamento
      for (const box of boxes) {
        if (this.canFitProduct(product, box)) {
          const remainingVolume = this.calculateRemainingVolume(box);
          if (remainingVolume < bestFit) {
            bestBox = box;
            bestFit = remainingVolume;
          }
        }
      }

      if (bestBox) {
        this.addProductToBox(product, bestBox);
      } else {
        // Cria nova caixa se necessário
        const newBox = this.createOptimalBox(product);
        if (newBox) {
          this.addProductToBox(product, newBox);
          boxes.push(newBox);
        } else {
          throw new Error(
            `Produto ${product.produto_id} com dimensões ${product.altura}x${product.largura}x${product.comprimento} é muito grande para qualquer caixa disponível`,
          );
        }
      }
    }

    return boxes;
  }
  private packWithOptimizedCombinations(products: Product[]): Box[] {
    const boxes: Box[] = [];
    const remainingProducts = [...products];

    while (remainingProducts.length > 0) {
      let bestCombination: { box: Box; products: Product[] } | null = null;
      let bestScore = 0;
      let bestProductIndex = 0;

      // Tenta todas as combinações possíveis
      for (let i = 0; i < remainingProducts.length; i++) {
        const currentProduct = remainingProducts[i];
        
        // Tenta colocar em caixa existente
        for (const box of boxes) {
          if (this.canFitProduct(currentProduct, box)) {
            const score = this.calculateProductFitScore(currentProduct, box);
            if (score > bestScore) {
              bestCombination = { box, products: [currentProduct] };
              bestScore = score;
              bestProductIndex = i;
            }
          }
        }

        // Tenta combinar com outros produtos restantes
        for (let j = i + 1; j < remainingProducts.length; j++) {
          const combination = [currentProduct, remainingProducts[j]];
          const box = this.findBestBoxForCombination(combination);
          
          if (box) {
            const score = this.calculateCombinationScore(combination, box);
            if (score > bestScore) {
              bestCombination = { box, products: combination };
              bestScore = score;
              bestProductIndex = i;
            }
          }
        }

        // Tenta combinar com 3 produtos
        for (let j = i + 1; j < remainingProducts.length; j++) {
          for (let k = j + 1; k < remainingProducts.length; k++) {
            const combination = [currentProduct, remainingProducts[j], remainingProducts[k]];
            const box = this.findBestBoxForCombination(combination);
            
            if (box) {
              const score = this.calculateCombinationScore(combination, box);
              if (score > bestScore) {
                bestCombination = { box, products: combination };
                bestScore = score;
                bestProductIndex = i;
              }
            }
          }
        }
      }

      if (bestCombination) {
        if (bestCombination.box.products.length === 0) {
          // Nova caixa
          boxes.push(bestCombination.box);
        }
        
        for (const product of bestCombination.products) {
          this.addProductToBox(product, bestCombination.box);
          // Remove da lista de produtos restantes
          const index = remainingProducts.indexOf(product);
          if (index > -1) {
            remainingProducts.splice(index, 1);
          }
        }
      } else {
        // Cria nova caixa para o produto atual
        const currentProduct = remainingProducts[0];
        const newBox = this.createOptimalBox(currentProduct);
        if (newBox) {
          this.addProductToBox(currentProduct, newBox);
          boxes.push(newBox);
          remainingProducts.shift();
        } else {
          throw new Error(
            `Produto ${currentProduct.produto_id} com dimensões ${currentProduct.altura}x${currentProduct.largura}x${currentProduct.comprimento} é muito grande para qualquer caixa disponível`,
          );
        }
      }
    }

    return boxes;
  }
  private createOptimalBox(product: Product): Box | null {
    const sortedBoxTypes = [1, 2, 3].sort((a, b) => {
      const boxA = this.availableBoxes.find((box) => box.type === a);
      const boxB = this.availableBoxes.find((box) => box.type === b);
      
      if (!boxA || !boxB) {
        return 0;
      }
      
      return this.calculateVolume(
        boxA.dimensions.height,
        boxA.dimensions.width,
        boxA.dimensions.length,
      ) - this.calculateVolume(
        boxB.dimensions.height,
        boxB.dimensions.width,
        boxB.dimensions.length,
      );
    });

    for (const boxType of sortedBoxTypes) {
      const newBox = this.createEmptyBox(boxType);
      if (this.canFitProduct(product, newBox)) {
        return newBox;
      }
    }

    return null;
  }

  private findBestBoxForCombination(products: Product[]): Box | null {
    const sortedBoxTypes = [1, 2, 3].sort((a, b) => {
      const boxA = this.availableBoxes.find((box) => box.type === a);
      const boxB = this.availableBoxes.find((box) => box.type === b);
      
      if (!boxA || !boxB) {
        return 0;
      }
      
      return this.calculateVolume(
        boxA.dimensions.height,
        boxA.dimensions.width,
        boxA.dimensions.length,
      ) - this.calculateVolume(
        boxB.dimensions.height,
        boxB.dimensions.width,
        boxB.dimensions.length,
      );
    });

    for (const boxType of sortedBoxTypes) {
      const testBox = this.createEmptyBox(boxType);
      
      if (this.canFitMultipleProducts(products, testBox)) {
        return testBox;
      }
    }

    return null;
  }

  private calculatePackingScore(boxes: Box[]): number {
    if (boxes.length === 0) return 0;
    
    const totalBoxVolume = boxes.reduce((sum, box) => sum + box.volume, 0);
    const totalProductVolume = boxes.reduce(
      (sum, box) => sum + box.products.reduce((productSum, product) => productSum + product.volume, 0),
      0,
    );
    
    const spaceUtilization = totalBoxVolume > 0 ? totalProductVolume / totalBoxVolume : 0;
    const boxEfficiency = 1 / boxes.length; // Menos caixas = melhor score
    
    return spaceUtilization * 0.7 + boxEfficiency * 0.3;
  }

  private calculateRemainingVolume(box: Box): number {
    return box.remainingSpace.height * box.remainingSpace.width * box.remainingSpace.length;
  }

  private calculateCombinationScore(products: Product[], box: Box): number {
    const totalProductVolume = products.reduce((sum, product) => sum + product.volume, 0);
    const spaceUtilization = totalProductVolume / box.volume;
    return spaceUtilization;
  }

  private calculateProductFitScore(product: Product, box: Box): number {
    const remainingVolume = this.calculateRemainingVolume(box);
    const productVolume = product.volume;
    return productVolume / (remainingVolume + productVolume);
  }

  private calculateSpaceUtilization(boxes: Box[]): number {
    if (boxes.length === 0) return 0;

    const totalBoxVolume = boxes.reduce((sum, box) => sum + box.volume, 0);
    const totalProductVolume = boxes.reduce(
      (sum, box) => sum + box.products.reduce((productSum, product) => productSum + product.volume, 0),
      0,
    );

    return totalBoxVolume > 0 ? totalProductVolume / totalBoxVolume : 0;
  }

  packOrder(pedidoId: number, products: Array<{ produto_id: string; dimensoes: { altura: number; largura: number; comprimento: number } }>): PackingResultDto {
    // Converte produtos para o formato interno
    const internalProducts: Product[] = products.map((product) => ({
      produto_id: product.produto_id,
      altura: product.dimensoes.altura,
      largura: product.dimensoes.largura,
      comprimento: product.dimensoes.comprimento,
      volume: this.calculateVolume(product.dimensoes.altura, product.dimensoes.largura, product.dimensoes.comprimento),
    }));

    try {
      // Empacota os produtos
      const boxes = this.packProducts(internalProducts);

      // Converte para formato de resposta
      const resultBoxes = boxes.map((box) => ({
        caixa_id: `Caixa ${box.type}`,
        produtos: box.products.map((product) => product.produto_id),
      }));

      return {
        pedido_id: pedidoId,
        caixas: resultBoxes,
      };
    } catch (error) {
      // Se algum produto não couber, retorna com observação
      const produtosQueNaoCabem = internalProducts.map(p => p.produto_id);
      return {
        pedido_id: pedidoId,
        caixas: [{
          caixa_id: null,
          produtos: produtosQueNaoCabem,
          observacao: 'Produto não cabe em nenhuma caixa disponível.',
        }],
      };
    }
  }
}
