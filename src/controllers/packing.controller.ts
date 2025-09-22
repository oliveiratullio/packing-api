import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { PackingService } from '../services/packing.service';
import { PackingRequestDto } from '../dto/packing-request.dto';
import { PackingResponseDto } from '../dto/packing-response.dto';

@ApiTags('Empacotamento')
@Controller('packing')
export class PackingController {
  constructor(private readonly packingService: PackingService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // 5 requisições por minuto para empacotamento
  @ApiOperation({
    summary: 'Empacota produtos em caixas',
    description: 'Recebe uma lista de pedidos e retorna a melhor forma de empacotar os produtos em caixas de papelão disponíveis.',
  })
  @ApiBody({
    type: PackingRequestDto,
    description: 'Lista de pedidos contendo produtos com suas dimensões',
    examples: {
      example1: {
        summary: 'Exemplo com múltiplos pedidos',
        value: {
          pedidos: [
            {
              pedido_id: 1,
              produtos: [
                { produto_id: "PS5", dimensoes: { altura: 40, largura: 10, comprimento: 25 } },
                { produto_id: "Volante", dimensoes: { altura: 40, largura: 30, comprimento: 30 } },
              ],
            },
            {
              pedido_id: 2,
              produtos: [
                { produto_id: "Joystick", dimensoes: { altura: 15, largura: 20, comprimento: 10 } },
                { produto_id: "Fifa 24", dimensoes: { altura: 10, largura: 30, comprimento: 10 } },
              ],
            },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Empacotamento realizado com sucesso',
    type: PackingResponseDto,
    examples: {
      example1: {
        summary: 'Resposta de sucesso',
        value: {
          pedidos: [
            {
              pedido_id: 1,
              caixas: [
                {
                  caixa_id: "Caixa 2",
                  produtos: ["PS5", "Volante"],
                },
              ],
            },
            {
              pedido_id: 2,
              caixas: [
                {
                  caixa_id: "Caixa 1",
                  produtos: ["Joystick", "Fifa 24"],
                },
              ],
            },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Dados de entrada inválidos',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Dados de entrada inválidos' },
        error: { type: 'string', example: 'Bad Request' },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Erro interno do servidor',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Erro interno do servidor' },
        error: { type: 'string', example: 'Internal Server Error' },
      },
    },
  })
  async packOrders(@Body() packingRequest: PackingRequestDto): Promise<PackingResponseDto> {
    const results = packingRequest.pedidos.map((pedido) =>
      this.packingService.packOrder(pedido.pedido_id, pedido.produtos),
    );

    return { pedidos: results };
  }
}
