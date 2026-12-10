import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LivrosModule } from './livros/livros.module';
import { AlunosModule } from './alunos/alunos.module';
import { ReservasModule } from './reservas/reservas.module';
import { LogsModule } from './logs/logs.module';

@Module({
  imports: [
    MongooseModule.forRoot('mongodb://localhost:27017/bibliotech'),
    LivrosModule,
    AlunosModule,
    ReservasModule,
    LogsModule,
  ],
})
export class AppModule {}