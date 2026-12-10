import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { livrosService, Livro } from '../../core/services/livro.service';
import { ModalService } from '../../core/services/modal.service';
import { InteracaoService } from '../../core/services/interacao.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class HeaderComponent {
  termoBusca = '';
  mostrarResultados = false;
  dropdownAberto = signal<'favoritos' | 'notificacoes' | null>(null);

  livroService = inject(livrosService);
  modalService = inject(ModalService);
  interacaoService = inject(InteracaoService);
  private router = inject(Router);

  toggleDropdown(tipo: 'favoritos' | 'notificacoes', event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    if (this.dropdownAberto() === tipo) {
      this.dropdownAberto.set(null);
    } else {
      this.dropdownAberto.set(tipo);
      if (tipo === 'notificacoes') {
        this.interacaoService.marcarTodasComoLidas();
      }
    }
  }

  get livrosFiltrados(): Livro[] {
    const lista = this.livroService.livros();
    if (!this.termoBusca.trim()) return lista;
    const termo = this.termoBusca.toLowerCase();
    return lista.filter(
      l => l.nome.toLowerCase().includes(termo) || l.autor.toLowerCase().includes(termo)
    );
  }

  exibirResultados(): void {
    this.mostrarResultados = true;
  }

  esconderResultados(): void {
    setTimeout(() => {
      this.mostrarResultados = false;
    }, 200);
  }

  selecionarLivro(livro: Livro): void {
    this.termoBusca = livro.nome;
    this.mostrarResultados = false;
    this.dropdownAberto.set(null);

    if (this.router.url !== '/home') {
      this.router.navigate(['/home']).then(() => {
        this.modalService.abrirModalLivro(livro);
      });
    } else {
      this.modalService.abrirModalLivro(livro);
    }
  }
}