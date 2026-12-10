import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { UpdateReservaDto } from './dto/update-reserva.dto';
import { Reserva } from './schemas/reserva.schema';

@Injectable()
export class ReservasService {
  constructor(@InjectModel(Reserva.name) private reservaModel: Model<Reserva>) {}

  create(createReservaDto: CreateReservaDto) {
    return new this.reservaModel(createReservaDto).save();
  }

  findAll() {
    return this.reservaModel.find().exec();
  }

  findOne(id: string) {
    return this.reservaModel.findById(id).exec();
  }

  update(id: string, updateReservaDto: UpdateReservaDto) {
    return this.reservaModel.findByIdAndUpdate(id, updateReservaDto, { new: true }).exec();
  }

  remove(id: string) {
    return this.reservaModel.findByIdAndDelete(id).exec();
  }
}