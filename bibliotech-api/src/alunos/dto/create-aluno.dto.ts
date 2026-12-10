import { ApiProperty } from '@nestjs/swagger';

export class CreateAlunoDto {
  @ApiProperty({ example: 'Ryan Barros' })
  nome: string;

  @ApiProperty({ example: 'Ryan@gmail.com' })
  email: string;

  @ApiProperty({ example: '123456' })
  senha: string;

  @ApiProperty({ example: 'img/ryan.jpg' })
  foto: string;

  @ApiProperty({ example: '09/10/2006' })
  dataNascimento: string;

  @ApiProperty({ example: 'RJ' })
  estadoNatal: string;

  @ApiProperty({ example: 'Brasileiro' })
  naturalidade: string;

  @ApiProperty({ example: '(21) 4002-8922' })
  telefone: string;

  @ApiProperty({ example: 'Catumbi - RJ' })
  endereco: string;

  @ApiProperty({ example: 'aluno', default: 'aluno' })
  tipo: string;
}