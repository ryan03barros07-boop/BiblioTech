import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, Aluno } from '../../../core/services/auth.service';
import { livrosService } from '../../../core/services/livro.service';
import { ReservaService } from '../../../core/services/reserva.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class AdminComponent {
  authService = inject(AuthService);
  livroService = inject(livrosService);
  reservaService = inject(ReservaService);

  abaAtiva = signal<'solicitacoes' | 'livros' | 'alunos'>('solicitacoes');

  // --- DASHBOARD (INDICADORES EM TEMPO REAL) ---
  totalLivros = computed(() => this.livroService.livros().length);
  livrosEmprestados = computed(() => this.livroService.livros().filter(l => l.reserva === true).length);
  livrosDisponiveis = computed(() => this.livroService.livros().filter(l => l.reserva === false).length);
  totalAlunos = computed(() => this.authService.alunos().length);
  solicitacoesPendentes = computed(() =>
    this.reservaService.solicitacoes().filter(s => s.status === 'Pendente').length
  );

  sucessoAluno = false;
  mensagemAluno = '';

  novoLivro = {
    nome: '',
    autor: '',
    categoria: 'Tecnologia & Programação',
    image: 'img/algoritmos.jpg'
  };

  novoAluno: Aluno = {
    nome: '',
    matricula: '',
    senha: '',
    email: '',
    telefone: '',
    endereco: '',
    dataNascimento: 'Não informado',
    estadoNatal: '',
    naturalidade: 'Brasileiro(a)'
  };

  buscaAluno = signal<string>('');
  alunoEmEdicao = signal<Aluno | null>(null);
  dadosEdicaoAluno: Partial<Aluno> = {};

  alunosFiltrados = computed(() => {
    const termo = this.buscaAluno().toLowerCase().trim();
    const lista = this.authService.alunos();
    if (!termo) return lista;

    return lista.filter(
      a =>
        a.nome.toLowerCase().includes(termo) ||
        a.matricula.toLowerCase().includes(termo)
    );
  });

  cadastrarLivro(): void {
    if (!this.novoLivro.nome.trim() || !this.novoLivro.autor.trim()) {
      alert('Preencha o nome e o autor do livro.');
      return;
    }

    this.livroService.adicionarLivro({
      nome: this.novoLivro.nome,
      autor: this.novoLivro.autor,
      categoria: this.novoLivro.categoria,
      image: this.novoLivro.image || 'img/algoritmos.jpg',
      reserva: false,
      devolucao: this.livroService.calcularDevolucao()
    });

    alert('Livro cadastrado com sucesso!');
    this.novoLivro = {
      nome: '',
      autor: '',
      categoria: 'Tecnologia & Programação',
      image: 'img/algoritmos.jpg'
    };
  }

  cadastrarAluno(): void {
    if (!this.novoAluno.nome.trim() || !this.novoAluno.matricula.trim() || !this.novoAluno.senha.trim()) {
      this.sucessoAluno = false;
      this.mensagemAluno = 'Preencha Nome, Matrícula e Senha do aluno.';
      return;
    }

    const res = this.authService.cadastrarAluno({ ...this.novoAluno });
    this.sucessoAluno = res.sucesso;
    this.mensagemAluno = res.mensagem;

    if (res.sucesso) {
      this.novoAluno = {
        nome: '',
        matricula: '',
        senha: '',
        email: '',
        telefone: '',
        endereco: '',
        dataNascimento: 'Não informado',
        estadoNatal: '',
        naturalidade: 'Brasileiro(a)'
      };
    }
  }

  abrirEdicaoAluno(aluno: Aluno): void {
    this.alunoEmEdicao.set(aluno);
    this.dadosEdicaoAluno = { ...aluno };
  }

  fecharEdicaoAluno(): void {
    this.alunoEmEdicao.set(null);
    this.dadosEdicaoAluno = {};
  }

  salvarEdicaoAluno(): void {
    const original = this.alunoEmEdicao();
    if (!original) return;

    this.authService.editarAlunoAdmin(original.matricula, this.dadosEdicaoAluno);
    alert('Dados do aluno atualizados!');
    this.fecharEdicaoAluno();
  }

  resetarSenha(aluno: Aluno): void {
    const novaSenha = prompt(`Digite a nova senha para ${aluno.nome} (Matrícula: ${aluno.matricula}):`, '123456');
    if (novaSenha && novaSenha.trim()) {
      this.authService.resetarSenhaAluno(aluno.matricula, novaSenha.trim());
      alert(`Senha de ${aluno.nome} redefinida com sucesso!`);
    }
  }

  excluirAluno(aluno: Aluno): void {
    const confirmar = confirm(`Tem certeza que deseja remover o cadastro de "${aluno.nome}" (Matrícula: ${aluno.matricula})?`);
    if (confirmar) {
      this.authService.removerAluno(aluno.matricula);
    }
  }

  sair(): void {
    this.authService.logout();
  }
}