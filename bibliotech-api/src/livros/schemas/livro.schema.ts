import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Livro extends Document {
  @Prop({ required: true })
  nome: string;

  @Prop({ required: true })
  autor: string;

  @Prop({ default: false })
  reserva: boolean;

  @Prop({ required: true })
  categoria: string;

  @Prop()
  image: string;

  @Prop()
  devolucao: string;
}

export const LivroSchema = SchemaFactory.createForClass(Livro);