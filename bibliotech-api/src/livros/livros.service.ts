import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Livro } from './schemas/livro.schema';

@Injectable()
export class LivrosService {
  constructor(@InjectModel(Livro.name) private livroModel: Model<Livro>) {}

  create(createLivroDto: any) {
    const novoLivro = new this.livroModel(createLivroDto);
    return novoLivro.save();
  }

  findAll() {
    return this.livroModel.find().exec();
  }

  findOne(id: string) {
    return this.livroModel.findById(id).exec();
  }

  update(id: string, updateLivroDto: any) {
    return this.livroModel.findByIdAndUpdate(id, updateLivroDto, { new: true }).exec();
  }

  remove(id: string) {
    return this.livroModel.findByIdAndDelete(id).exec();
  }

  async removePorNome(nome: string) {
    return this.livroModel.deleteMany({ nome }).exec();
  }

}