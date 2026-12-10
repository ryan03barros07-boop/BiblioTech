import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { addWeeks } from 'date-fns';

export interface Livro {
  _id?: string; // ID gerado automaticamente pelo MongoDB
  autor: string;
  nome: string;
  reserva: boolean;
  categoria: string;
  image: string;
  devolucao: string;
}

@Injectable({
  providedIn: 'root',
})
export class livrosService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/livros';

  // Signal reativo alimentado pela API
  private livroAtual = signal<Livro[]>([]);

  readonly livros = this.livroAtual.asReadonly();
  readonly meusLivros = computed(() =>
    this.livroAtual().filter((l) => l.reserva)
  );

  constructor() {
    this.carregarLivrosDoBanco();
  }

  // Busca os livros no MongoDB; se o banco estiver vazio, envia a lista inicial
  private carregarLivrosDoBanco() {
    this.http.get<Livro[]>(this.apiUrl).subscribe({
      next: (dados) => {
        if (dados.length === 0) {
          this.popularBancoInicial();
        } else {
          this.livroAtual.set(dados);
        }
      },
      error: (err) => console.error('Erro ao buscar livros da API:', err),
    });
  }

  // Envia a lista padrão para o MongoDB na primeira execução
  private popularBancoInicial() {
    const iniciais = this.obterLivrosIniciais();
    iniciais.forEach((livro) => {
      this.http.post<Livro>(this.apiUrl, livro).subscribe({
        next: (salvo) => this.livroAtual.update((lista) => [...lista, salvo]),
      });
    });
  }

  // --- Função para adicionar novo livro no MongoDB
  adicionarLivro(novoLivro: Livro) {
    this.http.post<Livro>(this.apiUrl, novoLivro).subscribe({
      next: (livroCriado) => {
        this.livroAtual.update((lista) => [...lista, livroCriado]);
      },
      error: (err) => console.error('Erro ao adicionar livro:', err),
    });
  }

  // --- Função para trocar a reserva do livro no MongoDB
  alternarReserva(nomeLivro: string) {
    const livroAlvo = this.livroAtual().find((l) => l.nome === nomeLivro);
    if (!livroAlvo || !livroAlvo._id) return;

    const novoStatus = !livroAlvo.reserva;
    const novaDevolucao = novoStatus ? this.calcularDevolucao() : livroAlvo.devolucao;

    this.http
      .patch<Livro>(`${this.apiUrl}/${livroAlvo._id}`, {
        reserva: novoStatus,
        devolucao: novaDevolucao,
      })
      .subscribe({
        next: (livroAtualizado) => {
          this.livroAtual.update((lista) =>
            lista.map((l) => (l._id === livroAtualizado._id ? livroAtualizado : l))
          );
        },
        error: (err) => console.error('Erro ao atualizar reserva:', err),
      });
  }

  // --- Função para calcular a data daqui a 2 semanas
  calcularDevolucao(): string {
    const dataHoje = new Date();
    const duasSemanas = addWeeks(dataHoje, 2);
    return duasSemanas.toLocaleDateString('pt-br');
  }

  private obterLivrosIniciais(): Livro[] {
    return [
      {
        autor: 'Aditya Y. Bhargava',
        nome: 'Entendendo algoritmos',
        reserva: false,
        categoria: 'Tecnologia & Programação',
        image: 'img/algoritmos.jpg',
        devolucao: this.calcularDevolucao(),
      },
      {
        autor: 'John Allspaw',
        nome: 'Manual de DevOps',
        reserva: false,
        categoria: 'Devops & Infraestrutura',
        image: 'img/devops.jpg',
        devolucao: this.calcularDevolucao(),
      },
      {
        autor: 'Daniel Schmitz',
        nome: ' Angular 17 do Zero',
        reserva: false,
        categoria: 'Tecnologia & Programação',
        image: 'img/angular.jpg',
        devolucao: this.calcularDevolucao(),
      },
      {
        autor: 'Aditya Y. Bhargava',
        nome: 'TI - Tec. Da Informação',
        reserva: false,
        categoria: 'Tecnologia & Programação',
        image: 'img/ti.jpg',
        devolucao: this.calcularDevolucao(),
      },
      {
        autor: 'Kai-Fu LEE',
        nome: 'Inteligência Artificial',
        reserva: false,
        categoria: 'Inteligência Artificial',
        image: 'img/ia.jpg',
        devolucao: this.calcularDevolucao(),
      },
      {
        autor: 'Antonio Gil',
        nome: 'O lado humano da tecnologia: 60 anos de estórias',
        reserva: false,
        categoria: 'Inteligência Artificial',
        image: 'img/ht.jpg',
        devolucao: this.calcularDevolucao(),
      },
      {
        autor: 'Kief Morris',
        nome: 'Infraestrutura como Código – 3ª Edição',
        reserva: false,
        categoria: 'Devops & Infraestrutura',
        image: 'img/qee.jpg',
        devolucao: this.calcularDevolucao(),
      },
      {
        autor: 'Chip Huyen',
        nome: 'Engenharia de IA: Construindo aplicações com modelos de fundação',
        reserva: false,
        categoria: 'Inteligência Artificial',
        image: 'img/en.jpg',
        devolucao: this.calcularDevolucao(),
      },
      {
        autor: 'Tom Taulli',
        nome: 'Introdução à Inteligência Artificial: uma Abordagem Não Técnica',
        reserva: false,
        categoria: 'Inteligência Artificial',
        image: 'img/qrr.jpg',
        devolucao: this.calcularDevolucao(),
      },
      {
        autor: 'Diego Rodrigues',
        nome: 'APRENDA GitLab CI/CD: Implemente DevOps com Deploys Automatizados e Feedback Contínuo: 3',
        reserva: false,
        categoria: 'Inteligência Artificial',
        image: 'img/git.jpg',
        devolucao: this.calcularDevolucao(),
      },
      {
        autor: 'Leonardo Leite (Autor), Paulo Meirelles (Autor), Fabio Kon (Autor)',
        nome: 'Como se faz DevOps',
        reserva: false,
        categoria: 'Devops & Infraestrutura',
        image: 'img/do.jpg',
        devolucao: this.calcularDevolucao(),
      },
      {
        autor: 'Antonio Siemsen Munhoz',
        nome: 'Fundamentos de tecnologia da informação e análise de sistemas para não analistas',
        reserva: false,
        categoria: 'Tecnologia & Programação',
        image: 'img/th.jpg',
        devolucao: this.calcularDevolucao(),
      },
      {
        autor: 'Paulo Fagundes',
        nome: 'Introdução à Inteligência Artificial com Python',
        reserva: false,
        categoria: 'Tecnologia & Programação',
        image: 'img/ph.jpg',
        devolucao: this.calcularDevolucao(),
      },
      {
        autor: 'Andrew Tanenbaum (Autor), Nick Feamster (Autor), David Wetherall (Tradutor), Daniel Vieira (Tradutor), Benedito Isaías Lima Fuly ',
        nome: 'Redes de Computadores',
        reserva: false,
        categoria: 'Devops & Infraestrutura',
        image: 'img/rc.jpg',
        devolucao: this.calcularDevolucao(),
      },
    ];
  }
}