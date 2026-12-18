import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  mensagemErro = signal<string>('');

  private authService = inject(AuthService);
  private router = inject(Router);

  entrar(matricula: string, senha: string): void {
    if (!matricula.trim() || !senha.trim()) {
      this.mensagemErro.set('Preencha a matrícula e a senha.');
      return;
    }

    const resultado = this.authService.login(matricula, senha);

    if (resultado.sucesso) {
      this.mensagemErro.set('');
      if (resultado.tipo === 'admin') {
        this.router.navigate(['/ADM']);
      } else {
        this.router.navigate(['/home']);
      }
    } else {
      this.mensagemErro.set(resultado.mensagem);
    }
  }
}