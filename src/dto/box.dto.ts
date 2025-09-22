import { ApiProperty } from '@nestjs/swagger';

export class BoxDto {
  @ApiProperty({
    description: 'ID da caixa (Caixa 1, Caixa 2, Caixa 3 ou null se não couber)',
    example: 'Caixa 1',
    nullable: true,
  })
  caixa_id: string | null;

  @ApiProperty({
    description: 'Lista de IDs dos produtos empacotados nesta caixa',
    type: [String],
    example: ['PS5', 'Volante'],
  })
  produtos: string[];

  @ApiProperty({
    description: 'Observação sobre o empacotamento (opcional)',
    example: 'Produto não cabe em nenhuma caixa disponível.',
    required: false,
  })
  observacao?: string;
}
