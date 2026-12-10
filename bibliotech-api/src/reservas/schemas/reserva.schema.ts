import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ReservaDocument = HydratedDocument<Reserva>;

@Schema()
export class Reserva {
  @Prop({ required: true })
  usuario_id: string;

  @Prop({ required: true })
  livro_id: string;

  @Prop({ required: true })
  data_reserva: string;

  @Prop({ required: true })
  data_limite_devolucao: string;

  @Prop({ default: '' })
  data_limite_devolucao_efetiva: string;

  @Prop({ default: 'ativa' })
  status: string;
}

export const ReservaSchema = SchemaFactory.createForClass(Reserva);