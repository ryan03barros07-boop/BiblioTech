import { ApiProperty } from '@nestjs/swagger';

export class CreateLivroDto {
  @ApiProperty({ example: 'Clean Code' })
  nome: string;

  @ApiProperty({ example: 'Robert C. Martin' })
  autor: string;

  @ApiProperty({ example: false })
  reserva: boolean;

  @ApiProperty({ example: 'Tecnologia & Programação' })
  categoria: string;

  @ApiProperty({ example: 'img/cleancode.jpg' })
  image: string;

  @ApiProperty({ example: '23/12/2026' })
  devolucao: string;
}