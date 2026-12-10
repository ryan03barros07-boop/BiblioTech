import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface LivroIndicado {
  titulo: string;
  autor: string;
  capa: string;
  descricao: string;
  linkInfo: string;
  tagPerfil: string;
}

export interface RespostasQuiz {
  area: string;
  nivel: string;
  objetivo: string;
}

@Injectable({
  providedIn: 'root'
})
export class IndicacaoService {
  private http = inject(HttpClient);
  private readonly STORAGE_KEY = 'bibliotech_quiz_indicacao';

  livroAtual = signal<LivroIndicado | null>(this.carregarSalvo());
  carregando = signal<boolean>(false);

  private carregarSalvo(): LivroIndicado | null {
    const salvo = localStorage.getItem(this.STORAGE_KEY);
    return salvo ? JSON.parse(salvo) : null;
  }

  private salvar(livro: LivroIndicado | null): void {
    if (livro) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(livro));
    } else {
      localStorage.removeItem(this.STORAGE_KEY);
    }
    this.livroAtual.set(livro);
  }

  // Fallback organizado por área caso a API demore ou oscile
  private fallbacksPorArea: Record<string, LivroIndicado> = {
    'programacao': {
      titulo: 'Código Limpo (Clean Code)',
      autor: 'Robert C. Martin',
      capa: 'https://covers.openlibrary.org/b/isbn/9780132350884-M.jpg',
      descricao: 'Guia essencial para escrever códigos legíveis, organizados e fáceis de manter no dia a dia.',
      linkInfo: 'https://openlibrary.org/isbn/9780132350884',
      tagPerfil: 'Desenvolvimento & Código'
    },
    'ia': {
      titulo: 'Artificial Intelligence: A Modern Approach',
      autor: 'Stuart Russell, Peter Norvig',
      capa: 'https://covers.openlibrary.org/b/isbn/9780136042594-M.jpg',
      descricao: 'A principal referência mundial sobre algoritmos inteligentes, aprendizado de máquina e agentes.',
      linkInfo: 'https://openlibrary.org/isbn/9780136042594',
      tagPerfil: 'Inteligência Artificial'
    },
    'devops': {
      titulo: 'The Phoenix Project (DevOps)',
      autor: 'Gene Kim, Kevin Behr',
      capa: 'https://covers.openlibrary.org/b/isbn/9780988262591-M.jpg',
      descricao: 'Como integrar desenvolvimento, operações, automação e entregas rápidas em equipes de TI.',
      linkInfo: 'https://openlibrary.org/isbn/9780988262591',
      tagPerfil: 'DevOps & Cloud'
    },
    'seguranca': {
      titulo: 'The Web Application Hacker\'s Handbook',
      autor: 'Dafydd Stuttard, Marcus Pinto',
      capa: 'https://covers.openlibrary.org/b/isbn/9781118026472-M.jpg',
      descricao: 'Técnicas práticas para encontrar e corrigir falhas de segurança em sistemas modernos.',
      linkInfo: 'https://openlibrary.org/isbn/9781118026472',
      tagPerfil: 'Cibersegurança'
    }
  };

  gerarIndicacaoPorQuiz(respostas: RespostasQuiz): void {
    this.carregando.set(true);

    const mapaTermos: Record<string, string> = {
      programacao: 'software programming clean code',
      ia: 'artificial intelligence machine learning',
      devops: 'devops cloud architecture',
      seguranca: 'cybersecurity network security'
    };

    const mapaLabels: Record<string, string> = {
      programacao: 'Programação',
      ia: 'IA & Dados',
      devops: 'DevOps & Infra',
      seguranca: 'Segurança'
    };

    const termoBusca = `${mapaTermos[respostas.area] || 'computer science'} ${respostas.nivel}`;
    const tagPerfil = `${mapaLabels[respostas.area] || 'TI'} • ${respostas.nivel}`;
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(termoBusca)}&limit=12`;

    this.http.get<any>(url).subscribe({
      next: (res) => {
        const docs = (res.docs || []).filter(
          (d: any) => d.cover_i && d.title && d.author_name?.length > 0
        );

        if (docs.length > 0) {
          const escolhido = docs[Math.floor(Math.random() * docs.length)];
          this.salvar({
            titulo: escolhido.title,
            autor: escolhido.author_name.slice(0, 2).join(', '),
            capa: `https://covers.openlibrary.org/b/id/${escolhido.cover_i}-M.jpg`,
            descricao: escolhido.first_sentence?.[0]
              ? String(escolhido.first_sentence[0]).slice(0, 105) + '...'
              : `Selecionado pelo quiz para seu foco em ${respostas.objetivo.toLowerCase()}.`,
            linkInfo: `https://openlibrary.org${escolhido.key}`,
            tagPerfil
          });
        } else {
          const fb = this.fallbacksPorArea[respostas.area] || this.fallbacksPorArea['programacao'];
          this.salvar({ ...fb, tagPerfil });
        }
        this.carregando.set(false);
      },
      error: () => {
        const fb = this.fallbacksPorArea[respostas.area] || this.fallbacksPorArea['programacao'];
        this.salvar({ ...fb, tagPerfil });
        this.carregando.set(false);
      }
    });
  }

  limparIndicacao(): void {
    this.salvar(null);
  }
}