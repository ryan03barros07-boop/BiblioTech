import { Injectable, signal, inject } from '@angular/core';
import { livrosService } from './livro.service';

export interface SolicitacaoReserva {
  id: string;
  alunoNome: string;
  alunoMatricula: string;
  livroTitulo: string;
  livroAutor: string;
  livroImagem: string;
  dataSolicitacao: string;
  status: 'Pendente' | 'Aprovada' | 'Recusada' | 'Entregue';
  dataDevolucao?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReservaService {
  private readonly STORAGE_RESERVAS = 'bibliotech_reservas';
  private livroService = inject(livrosService);

  solicitacoes = signal<SolicitacaoReserva[]>(this.carregarSolicitacoes());

  private carregarSolicitacoes(): SolicitacaoReserva[] {
    const dados = localStorage.getItem(this.STORAGE_RESERVAS);
    return dados ? JSON.parse(dados) : [];
  }

  private salvar(lista: SolicitacaoReserva[]): void {
    localStorage.setItem(this.STORAGE_RESERVAS, JSON.stringify(lista));
    this.solicitacoes.set(lista);
  }

  // Aluno solicita reserva na Home
  solicitarReserva(
    alunoNome: string,
    alunoMatricula: string,
    livroTitulo: string,
    livroAutor: string,
    livroImagem: string
  ): { sucesso: boolean; mensagem: string } {
    const jaSolicitou = this.solicitacoes().some(
      s =>
        s.alunoMatricula === alunoMatricula &&
        s.livroTitulo === livroTitulo &&
        (s.status === 'Pendente' || s.status === 'Aprovada')
    );

    if (jaSolicitou) {
      return {
        sucesso: false,
        mensagem: 'Você já possui uma solicitação pendente ou empréstimo ativo para este livro!'
      };
    }

    const nova: SolicitacaoReserva = {
      id: Date.now().toString(),
      alunoNome,
      alunoMatricula,
      livroTitulo,
      livroAutor,
      livroImagem: livroImagem || 'img/algoritmos.jpg',
      dataSolicitacao: new Date().toLocaleDateString('pt-BR'),
      status: 'Pendente'
    };

    this.salvar([nova, ...this.solicitacoes()]);
    return { sucesso: true, mensagem: 'Solicitação enviada! Aguarde a aprovação do administrador.' };
  }

  // Verifica se o aluno já tem pedido pendente para este livro
  temSolicitacaoPendente(alunoMatricula: string | undefined, livroTitulo: string | undefined): boolean {
    if (!alunoMatricula || !livroTitulo) return false;
    return this.solicitacoes().some(
      s => s.alunoMatricula === alunoMatricula && s.livroTitulo === livroTitulo && s.status === 'Pendente'
    );
  }

  // Admin aprova -> muda status para Aprovada e marca reserva=true no MongoDB
  aprovarSolicitacao(id: string): void {
    const alvo = this.solicitacoes().find(s => s.id === id);
    if (!alvo) return;

    const dataDevolucao = this.livroService.calcularDevolucao();

    // Atualiza o status do livro no banco (MongoDB) para emprestado
    const livroNoBanco = this.livroService.livros().find(l => l.nome === alvo.livroTitulo);
    if (livroNoBanco && !livroNoBanco.reserva) {
      this.livroService.alternarReserva(alvo.livroTitulo);
    }

    const atualizada = this.solicitacoes().map(item =>
      item.id === id
        ? {
            ...item,
            status: 'Aprovada' as const,
            dataDevolucao
          }
        : item
    );
    this.salvar(atualizada);
  }

  // Admin recusa o pedido
  recusarSolicitacao(id: string): void {
    const atualizada = this.solicitacoes().map(item =>
      item.id === id ? { ...item, status: 'Recusada' as const } : item
    );
    this.salvar(atualizada);
  }

  // Aluno devolve o livro em "Meus Livros" -> vai para Entregues e libera o livro no MongoDB
  devolverLivro(id: string): void {
    const alvo = this.solicitacoes().find(s => s.id === id);
    if (!alvo) return;

    const livroNoBanco = this.livroService.livros().find(l => l.nome === alvo.livroTitulo);
    if (livroNoBanco && livroNoBanco.reserva) {
      this.livroService.alternarReserva(alvo.livroTitulo);
    }

    const hoje = new Date().toLocaleDateString('pt-BR');
    const atualizada = this.solicitacoes().map(item =>
      item.id === id
        ? {
            ...item,
            status: 'Entregue' as const,
            dataDevolucao: hoje
          }
        : item
    );
    this.salvar(atualizada);
  }
}