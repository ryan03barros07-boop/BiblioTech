import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginComponent {
  private authService = inject(AuthService);
  mensagemErro = signal<string>('');

  entrar(matricula: string, senha: string) {
    const resultado = this.authService.login(matricula, senha);
    if (!resultado.sucesso) {
      this.mensagemErro.set(resultado.mensagem);
    }
  }
}