import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AlunosService } from './alunos.service';
import { AlunosController } from './alunos.controller';
import { Aluno, AlunoSchema } from './schemas/alunos.schemas';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Aluno.name, schema: AlunoSchema }]),
  ],
  controllers: [AlunosController],
  providers: [AlunosService],
})
export class AlunosModule {}