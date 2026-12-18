import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import * as bcrypt from 'bcrypt';

export type AlunoDocument = HydratedDocument<Aluno>;

@Schema()
export class Aluno {
  @Prop({ required: true })
  nome: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  senha: string;

  @Prop({ default: 'img/perfil.png' })
  foto: string;

  @Prop({ required: true })
  dataNascimento: string;

  @Prop({ required: true })
  estadoNatal: string;

  @Prop({ required: true })
  naturalidade: string;

  @Prop({ required: true })
  telefone: string;

  @Prop({ required: true })
  endereco: string;

  @Prop({ default: 'aluno' })
  tipo: string;
}

export const AlunoSchema = SchemaFactory.createForClass(Aluno);

// Hook que criptografa a senha automaticamente antes de salvar no banco
AlunoSchema.pre('save', async function () {
  if (!this.isModified('senha')) return;

  const salt = await bcrypt.genSalt(10);
  this.senha = await bcrypt.hash(this.senha, salt);
});