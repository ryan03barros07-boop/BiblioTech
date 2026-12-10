import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

export interface Aluno {
  nome: string;
  matricula: string;
  email: string;
  senha: string;
  foto?: string;
  dataNascimento?: string;
  estadoNatal?: string;
  naturalidade?: string;
  telefone?: string;
  endereco?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly STORAGE_ALUNOS = 'bibliotech_alunos';
  private readonly STORAGE_LOGADO = 'bibliotech_usuario_logado';

  // Signal com o aluno logado no momento (reativo para toda a aplicação)
  usuarioLogado = signal<Aluno | null>(this.carregarUsuarioLogado());
  isAdmin = signal<boolean>(localStorage.getItem('bibliotech_admin') === 'true');

  constructor(private router: Router) {
    this.inicializarAlunosPadrao();
  }

  // Garante que já exista pelo menos um aluno de teste no navegador
  private inicializarAlunosPadrao(): void {
    if (!localStorage.getItem(this.STORAGE_ALUNOS)) {
      const padrao: Aluno[] = [
        {
          nome: 'Ryan Barros',
          matricula: '20261001',
          email: 'Ryan@gmail.com',
          senha: '123',
          foto: 'img/belo.jpg',
          dataNascimento: '09/10/2006',
          estadoNatal: 'RJ',
          naturalidade: 'Brasileiro',
          telefone: '(21) 4002-8922',
          endereco: 'Catumbi - RJ'
        }
      ];
      localStorage.setItem(this.STORAGE_ALUNOS, JSON.stringify(padrao));
    }
  }

  private carregarUsuarioLogado(): Aluno | null {
    const dados = localStorage.getItem(this.STORAGE_LOGADO);
    return dados ? JSON.parse(dados) : null;
  }

  getAlunos(): Aluno[] {
    const dados = localStorage.getItem(this.STORAGE_ALUNOS);
    return dados ? JSON.parse(dados) : [];
  }

  // Chamado pelo Admin para criar novo login
  cadastrarAluno(novoAluno: Aluno): { sucesso: boolean; mensagem: string } {
    const alunos = this.getAlunos();
    
    if (alunos.some(a => a.matricula === novoAluno.matricula)) {
      return { sucesso: false, mensagem: 'Já existe um aluno com esta matrícula!' };
    }

    const alunoCompleto: Aluno = {
      ...novoAluno,
      foto: novoAluno.foto || 'img/belo.jpg',
      dataNascimento: 'Não informado',
      estadoNatal: 'Não informado',
      naturalidade: 'Brasileiro(a)',
      telefone: 'Não informado',
      endereco: 'Não informado'
    };

    alunos.push(alunoCompleto);
    localStorage.setItem(this.STORAGE_ALUNOS, JSON.stringify(alunos));
    return { sucesso: true, mensagem: 'Aluno cadastrado com sucesso!' };
  }

  // Validação obrigatória no Login
  login(matricula: string, senha: string): { sucesso: boolean; mensagem: string } {
    const mat = matricula.trim();
    const sen = senha.trim();

    if (!mat || !sen) {
      return { sucesso: false, mensagem: 'Preencha a matrícula e a senha!' };
    }

    // Login de Administrador
    if (mat === 'adminRodrigo' && sen === 'admin123') {
      this.isAdmin.set(true);
      this.usuarioLogado.set(null);
      localStorage.setItem('bibliotech_admin', 'true');
      localStorage.removeItem(this.STORAGE_LOGADO);
      this.router.navigate(['/ADM']);
      return { sucesso: true, mensagem: '' };
    }

    // Busca aluno cadastrado
    const alunos = this.getAlunos();
    const alunoEncontrado = alunos.find(a => a.matricula === mat && a.senha === sen);

    if (alunoEncontrado) {
      this.isAdmin.set(false);
      localStorage.removeItem('bibliotech_admin');
      this.usuarioLogado.set(alunoEncontrado);
      localStorage.setItem(this.STORAGE_LOGADO, JSON.stringify(alunoEncontrado));
      this.router.navigate(['/home']);
      return { sucesso: true, mensagem: '' };
    }

    return { sucesso: false, mensagem: 'Matrícula ou senha inválidos!' };
  }

  // Salva alterações feitas pelo aluno na tela de Perfil
  atualizarPerfil(dadosAtualizados: Partial<Aluno>): void {
    const atual = this.usuarioLogado();
    if (!atual) return;

    const alunoEditado: Aluno = { ...atual, ...dadosAtualizados };

    // Atualiza na lista geral de alunos
    const alunos = this.getAlunos().map(a =>
      a.matricula === atual.matricula ? alunoEditado : a
    );

    localStorage.setItem(this.STORAGE_ALUNOS, JSON.stringify(alunos));
    localStorage.setItem(this.STORAGE_LOGADO, JSON.stringify(alunoEditado));
    this.usuarioLogado.set(alunoEditado);
  }

  logout(): void {
    this.usuarioLogado.set(null);
    this.isAdmin.set(false);
    localStorage.removeItem(this.STORAGE_LOGADO);
    localStorage.removeItem('bibliotech_admin');
    this.router.navigate(['/login']);
  }
}