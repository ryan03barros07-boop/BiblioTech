import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../shared/header/header';
@Component({
  selector: 'app-configuracoes',
  standalone: true,
  imports: [CommonModule, RouterLink, HeaderComponent],
  templateUrl: './configuracoes.html',
  styleUrl: './configuracoes.css'
})
export class ConfiguracoesComponent implements OnInit {
  traducoes: any = {
    pt: { titulo: 'Configuração', modoEscuro: 'Modo Escuro', idioma: 'Idioma' },
    en: { titulo: 'Settings', modoEscuro: 'Dark Mode', idioma: 'Language' },
    es: { titulo: 'Configuración', modoEscuro: 'Modo Oscuro', idioma: 'Idioma' }
  };

  idiomaAtual = 'pt';
  textos = this.traducoes[this.idiomaAtual];
  modoEscuroAtivo = false;

  ngOnInit(): void {
    this.modoEscuroAtivo = document.body.classList.contains('dark-theme');
  }

  alternarModoEscuro(event: any) {
    this.modoEscuroAtivo = event.target.checked;
    if (this.modoEscuroAtivo) {
      document.body.classList.add('dark-theme');
      localStorage.setItem('bibliotech_dark_theme', 'true');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('bibliotech_dark_theme', 'false');
    }
  }

  mudarIdioma(event: any) {
    const idiomaSelecionado = event.target.value;
    this.idiomaAtual = idiomaSelecionado;
    this.textos = this.traducoes[this.idiomaAtual]; 
  }
}