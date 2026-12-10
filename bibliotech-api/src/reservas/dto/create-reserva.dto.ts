import { ApiProperty } from '@nestjs/swagger';

export class CreateReservaDto {
  @ApiProperty({ example: '67573a1b2c3d4e5f6a7b8c9d' })
  usuario_id: string;

  @ApiProperty({ example: '6b170a0cdbf3b4a1aa997d2b' })
  livro_id: string;

  @ApiProperty({ example: '09/12/2026' })
  data_reserva: string;

  @ApiProperty({ example: '16/12/2026' })
  data_limite_devolucao: string;

  @ApiProperty({ example: '', required: false })
  data_limite_devolucao_efetiva?: string;

  @ApiProperty({ example: 'ativa', default: 'ativa' })
  status: string;
}