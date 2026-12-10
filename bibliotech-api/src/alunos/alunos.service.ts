import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateAlunoDto } from './dto/create-aluno.dto';
import { UpdateAlunoDto } from './dto/update-aluno.dto';
import { Aluno } from './schemas/alunos.schemas';

@Injectable()
export class AlunosService {
  constructor(@InjectModel(Aluno.name) private alunoModel: Model<Aluno>) {}

  create(createAlunoDto: CreateAlunoDto) {
    return new this.alunoModel(createAlunoDto).save();
  }

  findAll() {
    return this.alunoModel.find().exec();
  }

  findOne(id: string) {
    return this.alunoModel.findById(id).exec();
  }

  update(id: string, updateAlunoDto: UpdateAlunoDto) {
    return this.alunoModel.findByIdAndUpdate(id, updateAlunoDto, { new: true }).exec();
  }

  remove(id: string) {
    return this.alunoModel.findByIdAndDelete(id).exec();
  }

  async login(email: string, senha: string) {
    const aluno = await this.alunoModel.findOne({ email, senha }).exec();
    if (!aluno) {
      throw new UnauthorizedException('E-mail ou senha inválidos');
    }
    return aluno;
  }
}