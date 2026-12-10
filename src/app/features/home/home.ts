import { Component, inject, signal } from '@angular/core';
import { livrosService } from '../../core/services/livro.service';
import { ModalService } from '../../core/services/modal.service';
import { AuthService } from '../../core/services/auth.service';
import { ReservaService } from '../../core/services/reserva.service';
import { InteracaoService } from '../../core/services/interacao.service';
import { IndicacaoService, RespostasQuiz } from '../../core/services/indicacao.service';
import { HeaderComponent } from '../../shared/header/header';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, HeaderComponent],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent {
  livroService = inject(livrosService);
  modalService = inject(ModalService);
  authService = inject(AuthService);
  reservaService = inject(ReservaService);
  interacaoService = inject(InteracaoService);
  indicacaoService = inject(IndicacaoService);

  // Controle do Quiz de Indicação
  passoQuiz = signal<number>(1);
  respostasQuiz: RespostasQuiz = {
    area: 'programacao',
    nivel: 'Iniciante',
    objetivo: 'Prática e Projetos'
  };

  escolherArea(area: string): void {
    this.respostasQuiz.area = area;
    this.passoQuiz.set(2);
  }

  escolherNivel(nivel: string): void {
    this.respostasQuiz.nivel = nivel;
    this.passoQuiz.set(3);
  }

  escolherObjetivo(objetivo: string): void {
    this.respostasQuiz.objetivo = objetivo;
    this.indicacaoService.gerarIndicacaoPorQuiz(this.respostasQuiz);
  }

  reiniciarQuiz(): void {
    this.indicacaoService.limparIndicacao();
    this.passoQuiz.set(1);
  }

  jaSolicitouEsteLivro(): boolean {
    const aluno = this.authService.usuarioLogado();
    const livro = this.modalService.livro();
    return this.reservaService.temSolicitacaoPendente(aluno?.matricula, livro?.nome);
  }

  solicitarReservaLivro(): void {
    const aluno = this.authService.usuarioLogado();
    const livro = this.modalService.livro();

    if (!aluno) {
      alert('Faça login como aluno para reservar um livro.');
      return;
    }

    if (!livro) return;

    const resultado = this.reservaService.solicitarReserva(
      aluno.nome,
      aluno.matricula,
      livro.nome,
      livro.autor,
      livro.image
    );

    alert(resultado.mensagem);
    if (resultado.sucesso) {
      this.modalService.fecharModal();
    }
  }

  favoritarLivroAtual(): void {
    const livro = this.modalService.livro();
    if (livro) {
      this.interacaoService.alternarFavorito(livro);
    }
  }
}