import { Component, inject, signal, computed } from '@angular/core';
import { ModalService } from '../../../core/services/modal.service';
import { Livro, livrosService } from '../../../core/services/livro.service';
import { AuthService } from '../../../core/services/auth.service';
import { ReservaService } from '../../../core/services/reserva.service';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-admin',
  imports: [ReactiveFormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class AdminComponent {
  livroService = inject(livrosService);
  modalService = inject(ModalService);
  authService = inject(AuthService);
  reservaService = inject(ReservaService);
  private fb = inject(FormBuilder);

  // Controla qual aba da sidebar está selecionada
  abaAtiva = signal<'livros' | 'alunos' | 'solicitacoes'>('livros');

  // Controla qual formulário será exibido dentro do modal
  tipoModal = signal<'livro' | 'aluno'>('livro');

  // Contador de solicitações pendentes para exibir na badge do menu
  totalPendentes = computed(() =>
    this.reservaService.solicitacoes().filter(s => s.status === 'Pendente').length
  );

  // Formulário de Livros
  livroForm = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    autor: ['', [Validators.required]],
    categoria: ['', [Validators.required]],
    image: ['', [Validators.required]],
    devolucao: [''],
    reserva: [false, [Validators.required]],
    status: ['Disponível']
  });

  // Formulário de Alunos
  alunoForm = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(3)]],
    matricula: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required, Validators.minLength(6)]]
  });

  selecionarAba(aba: 'livros' | 'alunos' | 'solicitacoes'): void {
    this.abaAtiva.set(aba);
  }

  abrirModalCadastro(tipo: 'livro' | 'aluno'): void {
    this.tipoModal.set(tipo);
    this.modalService.abriModal();
  }

  validaReserva(reservado: boolean): string {
    if (reservado) {
      return this.livroService.calcularDevolucao();
    }
    return '';
  }

  onSubmitLivro(): void {
    if (this.livroForm.invalid) {
      this.livroForm.markAllAsTouched();
      return;
    }

    const formValues = this.livroForm.value;
    const dataDevolucao = this.validaReserva(!!formValues.reserva);

    const novoLivro: Livro = {
      nome: formValues.nome!,
      autor: formValues.autor!,
      devolucao: dataDevolucao,
      reserva: formValues.reserva ?? false,
      categoria: formValues.categoria!,
      image: formValues.image!,
    };

    this.livroService.adicionarLivro(novoLivro);
    this.livroForm.reset({ status: 'Disponível', reserva: false });
    this.modalService.fecharModal();
  }

  onSubmitAluno(): void {
    if (this.alunoForm.invalid) {
      this.alunoForm.markAllAsTouched();
      return;
    }

    const formValues = this.alunoForm.value;
    const resultado = this.authService.cadastrarAluno({
      nome: formValues.nome!,
      matricula: formValues.matricula!,
      email: formValues.email!,
      senha: formValues.senha!
    });

    if (!resultado.sucesso) {
      alert(resultado.mensagem);
      return;
    }

    alert(resultado.mensagem);
    this.alunoForm.reset();
    this.modalService.fecharModal();
  }

  aprovarReserva(id: string): void {
    this.reservaService.aprovarSolicitacao(id);
  }

  recusarReserva(id: string): void {
    this.reservaService.recusarSolicitacao(id);
  }

  sair(): void {
    this.authService.logout();
  }
}