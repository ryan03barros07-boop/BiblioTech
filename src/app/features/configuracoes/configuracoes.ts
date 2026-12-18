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
    pt: { titulo: 'Configuração', modoEscuro: 'Modo Escuro', temaNatal: 'Tema de Natal 🎄', idioma: 'Idioma' },
    en: { titulo: 'Settings', modoEscuro: 'Dark Mode', temaNatal: 'Christmas Theme 🎄', idioma: 'Language' },
    es: { titulo: 'Configuración', modoEscuro: 'Modo Oscuro', temaNatal: 'Tema de Navidad 🎄', idioma: 'Idioma' }
  };

  idiomaAtual = 'pt';
  textos = this.traducoes[this.idiomaAtual];
  modoEscuroAtivo = false;
  temaNatalAtivo = false;

  ngOnInit(): void {
    this.modoEscuroAtivo = document.body.classList.contains('dark-theme');
    this.temaNatalAtivo = document.body.classList.contains('natal-theme');
  }

  alternarModoEscuro(event: any) {
    this.modoEscuroAtivo = event.target.checked;
    if (this.modoEscuroAtivo) {
      document.body.classList.remove('natal-theme');
      this.temaNatalAtivo = false;
      localStorage.setItem('bibliotech_natal_theme', 'false');

      document.body.classList.add('dark-theme');
      localStorage.setItem('bibliotech_dark_theme', 'true');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('bibliotech_dark_theme', 'false');
    }
  }

  alternarTemaNatal(event: any) {
    this.temaNatalAtivo = event.target.checked;
    if (this.temaNatalAtivo) {
      document.body.classList.remove('dark-theme');
      this.modoEscuroAtivo = false;
      localStorage.setItem('bibliotech_dark_theme', 'false');

      document.body.classList.add('natal-theme');
      localStorage.setItem('bibliotech_natal_theme', 'true');
    } else {
      document.body.classList.remove('natal-theme');
      localStorage.setItem('bibliotech_natal_theme', 'false');
    }
  }

  mudarIdioma(event: any) {
    const idiomaSelecionado = event.target.value;
    this.idiomaAtual = idiomaSelecionado;
    this.textos = this.traducoes[this.idiomaAtual];
  }
}