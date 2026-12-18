import { Injectable, signal, inject } from '@angular/core';
import { Router } from '@angular/router';

export interface Aluno {
  nome: string;
  matricula: string;
  senha: string;
  email: string;
  telefone: string;
  endereco: string;
  dataNascimento: string;
  estadoNatal: string;
  naturalidade: string;
  foto?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly STORAGE_ALUNOS = 'bibliotech_alunos';
  private readonly STORAGE_LOGADO = 'bibliotech_usuario_logado';
  private readonly STORAGE_ADMIN = 'bibliotech_admin_logado';

  private router = inject(Router);

  alunos = signal<Aluno[]>(this.carregarAlunos());
  usuarioLogado = signal<Aluno | null>(this.carregarUsuarioLogado());
  isAdmin = signal<boolean>(localStorage.getItem(this.STORAGE_ADMIN) === 'true');

  private carregarAlunos(): Aluno[] {
    const dados = localStorage.getItem(this.STORAGE_ALUNOS);
    if (dados) {
      const lista = JSON.parse(dados);
      if (lista.length > 0) return lista;
    }

    // Aluno padrão inicial para login rápido
    const iniciais: Aluno[] = [
      {
        nome: 'Miguel Pereira',
        matricula: '12',
        senha: '123456',
        email: 'miguel.pereira@bibliotech.com',
        telefone: '(21) 99999-8888',
        endereco: 'Centro, Rio de Janeiro - RJ',
        dataNascimento: '15/05/2006',
        estadoNatal: 'Rio de Janeiro',
        naturalidade: 'Brasileiro',
        foto: 'img/belo.jpg'
      }
    ];
    localStorage.setItem(this.STORAGE_ALUNOS, JSON.stringify(iniciais));
    return iniciais;
  }

  private carregarUsuarioLogado(): Aluno | null {
    const dados = localStorage.getItem(this.STORAGE_LOGADO);
    return dados ? JSON.parse(dados) : null;
  }

  private salvarAlunos(lista: Aluno[]): void {
    localStorage.setItem(this.STORAGE_ALUNOS, JSON.stringify(lista));
    this.alunos.set(lista);
  }

  login(identificador: string, senha: string): { sucesso: boolean; tipo?: 'admin' | 'aluno'; mensagem: string } {
    const idLimpo = identificador.trim();
    const senhaLimpa = senha.trim();

    if (idLimpo === 'adminRodrigo' && senhaLimpa === 'admin123') {
      localStorage.setItem(this.STORAGE_ADMIN, 'true');
      localStorage.removeItem(this.STORAGE_LOGADO);
      this.usuarioLogado.set(null);
      this.isAdmin.set(true);
      return { sucesso: true, tipo: 'admin', mensagem: '' };
    }

    const encontrado = this.alunos().find(
      a => a.matricula === idLimpo && a.senha === senhaLimpa
    );

    if (encontrado) {
      localStorage.setItem(this.STORAGE_LOGADO, JSON.stringify(encontrado));
      localStorage.removeItem(this.STORAGE_ADMIN);
      this.usuarioLogado.set(encontrado);
      this.isAdmin.set(false);
      return { sucesso: true, tipo: 'aluno', mensagem: '' };
    }

    return { sucesso: false, mensagem: 'Matrícula ou senha inválidos!' };
  }

  cadastrarAluno(novo: Aluno): { sucesso: boolean; mensagem: string } {
    const existe = this.alunos().some(a => a.matricula === novo.matricula);
    if (existe) {
      return { sucesso: false, mensagem: 'Já existe um aluno cadastrado com essa matrícula!' };
    }
    this.salvarAlunos([...this.alunos(), novo]);
    return { sucesso: true, mensagem: 'Aluno cadastrado com sucesso!' };
  }

  atualizarPerfil(dadosAtualizados: Partial<Aluno>): void {
    const atual = this.usuarioLogado();
    if (!atual) return;

    const atualizado: Aluno = { ...atual, ...dadosAtualizados };
    const novaLista = this.alunos().map(a =>
      a.matricula === atual.matricula ? atualizado : a
    );

    this.salvarAlunos(novaLista);
    localStorage.setItem(this.STORAGE_LOGADO, JSON.stringify(atualizado));
    this.usuarioLogado.set(atualizado);
  }

  editarAlunoAdmin(matriculaOriginal: string, dados: Partial<Aluno>): void {
    const novaLista = this.alunos().map(a =>
      a.matricula === matriculaOriginal ? { ...a, ...dados } : a
    );
    this.salvarAlunos(novaLista);

    if (this.usuarioLogado()?.matricula === matriculaOriginal) {
      const atualizado =
        novaLista.find(a => a.matricula === (dados.matricula || matriculaOriginal)) || null;
      if (atualizado) {
        localStorage.setItem(this.STORAGE_LOGADO, JSON.stringify(atualizado));
        this.usuarioLogado.set(atualizado);
      }
    }
  }

  resetarSenhaAluno(matricula: string, novaSenha: string): void {
    const novaLista = this.alunos().map(a =>
      a.matricula === matricula ? { ...a, senha: novaSenha } : a
    );
    this.salvarAlunos(novaLista);
  }

  removerAluno(matricula: string): void {
    const novaLista = this.alunos().filter(a => a.matricula !== matricula);
    this.salvarAlunos(novaLista);
  }

  logout(): void {
    localStorage.removeItem(this.STORAGE_LOGADO);
    localStorage.removeItem(this.STORAGE_ADMIN);
    this.usuarioLogado.set(null);
    this.isAdmin.set(false);
    this.router.navigate(['/login']);
  }
}