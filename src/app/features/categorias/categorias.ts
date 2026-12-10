import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { livrosService } from '../../core/services/livro.service';
import { ModalService } from '../../core/services/modal.service';
import { AuthService } from '../../core/services/auth.service';
import { ReservaService } from '../../core/services/reserva.service';
import { InteracaoService } from '../../core/services/interacao.service';
import { HeaderComponent } from '../../shared/header/header';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule, RouterLink, HeaderComponent],
  templateUrl: './categorias.html',
  styleUrl: './categorias.css'
})
export class CategoriasComponent {
  livroService = inject(livrosService);
  modalService = inject(ModalService);
  authService = inject(AuthService);
  reservaService = inject(ReservaService);
  interacaoService = inject(InteracaoService);

  categoriaFiltrar(categoriaNome: string) {
    return this.livroService.livros().filter(livro => livro.categoria === categoriaNome);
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