import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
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
    return this.alunoModel.find().select('-senha').exec();
  }

  findOne(id: string) {
    return this.alunoModel.findById(id).select('-senha').exec();
  }

  async update(id: string, updateAlunoDto: UpdateAlunoDto) {

    if (updateAlunoDto.senha) {
      const aluno = await this.alunoModel.findById(id).exec();
      if (!aluno) {
        throw new NotFoundException('Aluno não encontrado');
      }
      Object.assign(aluno, updateAlunoDto);
      return aluno.save();
    }

    return this.alunoModel
      .findByIdAndUpdate(id, updateAlunoDto, { new: true })
      .select('-senha')
      .exec();
  }

  remove(id: string) {
    return this.alunoModel.findByIdAndDelete(id).exec();
  }

  async login(email: string, senha: string) {
    // 1. Busca o aluno apenas pelo e-mail
    const aluno = await this.alunoModel.findOne({ email }).exec();
    if (!aluno) {
      throw new UnauthorizedException('E-mail ou senha inválidos');
    }

    // 2. Compara a senha digitada com a senha criptografada do banco
    const senhaValida = await bcrypt.compare(senha, aluno.senha);
    if (!senhaValida) {
      throw new UnauthorizedException('E-mail ou senha inválidos');
    }

    // 3. Retorna os dados do aluno removendo a senha por segurança
    const alunoObj = JSON.parse(JSON.stringify(aluno));
    delete alunoObj.senha;
    return alunoObj;
  }
}