import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ReservaService, SolicitacaoReserva } from '../../core/services/reserva.service';
import { HeaderComponent } from '../../shared/header/header';
@Component({
  selector: 'app-meus-livros',
  standalone: true,
  imports: [CommonModule, RouterLink, HeaderComponent],
  templateUrl: './meus-livros.html',
  styleUrl: './meus-livros.css'
})
export class MeusLivrosComponent {
  authService = inject(AuthService);
  reservaService = inject(ReservaService);

  modalAberto = false;
  livroAtual: SolicitacaoReserva | null = null;

  livrosEmprestados = computed(() => {
    const matricula = this.authService.usuarioLogado()?.matricula;
    return this.reservaService
      .solicitacoes()
      .filter(s => s.alunoMatricula === matricula && s.status === 'Aprovada');
  });

  livrosEntregues = computed(() => {
    const matricula = this.authService.usuarioLogado()?.matricula;
    return this.reservaService
      .solicitacoes()
      .filter(s => s.alunoMatricula === matricula && s.status === 'Entregue');
  });

  livrosPendentes = computed(() => {
    const matricula = this.authService.usuarioLogado()?.matricula;
    return this.reservaService
      .solicitacoes()
      .filter(s => s.alunoMatricula === matricula && s.status === 'Pendente');
  });

  abrirModal(item: SolicitacaoReserva) {
    this.livroAtual = item;
    this.modalAberto = true;
  }

  fecharModal() {
    this.modalAberto = false;
    this.livroAtual = null;
  }

  devolver(id: string) {
    this.reservaService.devolverLivro(id);
    this.fecharModal();
  }
}