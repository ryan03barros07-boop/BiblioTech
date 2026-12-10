import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Component, inject, signal } from '@angular/core';
import { AuthService, Aluno } from '../../core/services/auth.service';
import { HeaderComponent } from '../../shared/header/header';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, HeaderComponent],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
})
export class PerfilComponent {
  authService = inject(AuthService);

  editando = signal<boolean>(false);
  dadosEdicao: Partial<Aluno> = {};

  get aluno(): Aluno | null {
    return this.authService.usuarioLogado();
  }

  ativarEdicao(): void {
    if (!this.aluno) return;
    this.dadosEdicao = { ...this.aluno };
    this.editando.set(true);
  }

  cancelarEdicao(): void {
    this.editando.set(false);
  }

  salvarEdicao(): void {
    this.authService.atualizarPerfil(this.dadosEdicao);
    this.editando.set(false);
  }

  alterarFoto(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const arquivo = input.files[0];
    if (!arquivo.type.startsWith('image/')) {
      alert('Por favor, selecione um arquivo de imagem válido.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxTamanho = 300;
        let largura = img.width;
        let altura = img.height;

        if (largura > altura) {
          if (largura > maxTamanho) {
            altura = Math.round((altura * maxTamanho) / largura);
            largura = maxTamanho;
          }
        } else {
          if (altura > maxTamanho) {
            largura = Math.round((largura * maxTamanho) / altura);
            altura = maxTamanho;
          }
        }

        canvas.width = largura;
        canvas.height = altura;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, largura, altura);

        const fotoBase64 = canvas.toDataURL('image/jpeg', 0.85);
        this.dadosEdicao.foto = fotoBase64;
        this.authService.atualizarPerfil({ foto: fotoBase64 });
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(arquivo);
  }

  sair(): void {
    this.authService.logout();
  }
}