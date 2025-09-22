import { ApiProperty } from '@nestjs/swagger';
import { BoxDto } from './box.dto';

export class PackingResultDto {
  @ApiProperty({
    description: 'ID do pedido',
    example: 1,
  })
  pedido_id: number;

  @ApiProperty({
    description: 'Lista de caixas utilizadas para empacotar o pedido',
    type: [BoxDto],
  })
  caixas: BoxDto[];
}

export class PackingResponseDto {
  @ApiProperty({
    description: 'Lista de resultados de empacotamento para cada pedido',
    type: [PackingResultDto],
  })
  pedidos: PackingResultDto[];
}
