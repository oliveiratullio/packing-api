import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsPositive, Min, Max, IsString, IsNotEmpty, ValidateNested, Length } from 'class-validator';
import { Type } from 'class-transformer';

export class DimensoesDto {
  @ApiProperty({
    description: 'Altura do produto em centímetros',
    example: 10,
    minimum: 0.1,
    maximum: 200,
  })
  @IsNumber()
  @IsPositive()
  @Min(0.1)
  @Max(200)
  altura: number;

  @ApiProperty({
    description: 'Largura do produto em centímetros',
    example: 15,
    minimum: 0.1,
    maximum: 200,
  })
  @IsNumber()
  @IsPositive()
  @Min(0.1)
  @Max(200)
  largura: number;

  @ApiProperty({
    description: 'Comprimento do produto em centímetros',
    example: 20,
    minimum: 0.1,
    maximum: 200,
  })
  @IsNumber()
  @IsPositive()
  @Min(0.1)
  @Max(200)
  comprimento: number;
}

export class ProductDto {
  @ApiProperty({
    description: 'ID único do produto',
    example: 'PS5',
    minLength: 1,
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 50)
  produto_id: string;

  @ApiProperty({
    description: 'Dimensões do produto',
    type: DimensoesDto,
  })
  @ValidateNested()
  @Type(() => DimensoesDto)
  dimensoes: DimensoesDto;
}
