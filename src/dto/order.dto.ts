import { ApiProperty } from '@nestjs/swagger';
import { IsArray, ValidateNested, ArrayMinSize, ArrayMaxSize, IsNumber, IsPositive, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ProductDto } from './product.dto';

export class OrderDto {
  @ApiProperty({
    description: 'ID único do pedido',
    example: 1,
    minimum: 1,
    maximum: 999999,
  })
  @IsNumber()
  @IsPositive()
  @Min(1)
  @Max(999999)
  pedido_id: number;

  @ApiProperty({
    description: 'Lista de produtos do pedido',
    type: [ProductDto],
    minItems: 1,
    maxItems: 50,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ProductDto)
  produtos: ProductDto[];
}
