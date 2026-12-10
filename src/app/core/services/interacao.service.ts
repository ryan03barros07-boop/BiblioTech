import { Injectable, signal, computed, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { ReservaService } from './reserva.service';
import { Livro } from './livro.service';

export interface NotificacaoItem {
  id: string;
  titulo: string;
  mensagem: string;
  tipo: 'aprovado' | 'recusado' | 'atraso' | 'aviso';
  data: string;
  lida: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class InteracaoService {
  private readonly STORAGE_FAVORITOS = 'bibliotech_favoritos';
  private readonly STORAGE_LIDAS = 'bibliotech_notificacoes_lidas';

  private authService = inject(AuthService);
  private reservaService = inject(ReservaService);

  // Mapa: { [matricula]: Livro[] }
  private favoritosPorAluno = signal<Record<string, Livro[]>>(this.carregarFavoritos());
  private idsLidos = signal<string[]>(this.carregarLidas());

  private carregarFavoritos(): Record<string, Livro[]> {
    const dados = localStorage.getItem(this.STORAGE_FAVORITOS);
    return dados ? JSON.parse(dados) : {};
  }

  private carregarLidas(): string[] {
    const dados = localStorage.getItem(this.STORAGE_LIDAS);
    return dados ? JSON.parse(dados) : [];
  }

  // Lista de favoritos do aluno logado
  meusFavoritos = computed<Livro[]>(() => {
    const mat = this.authService.usuarioLogado()?.matricula;
    if (!mat) return [];
    return this.favoritosPorAluno()[mat] || [];
  });

  ehFavorito(nomeLivro: string | undefined): boolean {
    if (!nomeLivro) return false;
    return this.meusFavoritos().some(l => l.nome === nomeLivro);
  }

  alternarFavorito(livro: Livro): void {
    const mat = this.authService.usuarioLogado()?.matricula;
    if (!mat) {
      alert('Faça login para favoritar livros!');
      return;
    }

    const mapaAtual = { ...this.favoritosPorAluno() };
    const listaAluno = mapaAtual[mat] || [];
    const existe = listaAluno.some(l => l.nome === livro.nome);

    if (existe) {
      mapaAtual[mat] = listaAluno.filter(l => l.nome !== livro.nome);
    } else {
      mapaAtual[mat] = [livro, ...listaAluno];
    }

    localStorage.setItem(this.STORAGE_FAVORITOS, JSON.stringify(mapaAtual));
    this.favoritosPorAluno.set(mapaAtual);
  }

  // Gera notificações automáticas baseadas nos pedidos e prazos do aluno logado
  minhasNotificacoes = computed<NotificacaoItem[]>(() => {
    const aluno = this.authService.usuarioLogado();
    if (!aluno) return [];

    const lidas = this.idsLidos();
    const reservasAluno = this.reservaService
      .solicitacoes()
      .filter(s => s.alunoMatricula === aluno.matricula);

    const lista: NotificacaoItem[] = [];
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    for (const r of reservasAluno) {
      if (r.status === 'Aprovada') {
        const idAprov = `aprov_${r.id}`;
        lista.push({
          id: idAprov,
          titulo: 'Reserva Aprovada!',
          mensagem: `Seu pedido para "${r.livroTitulo}" foi aceito. Devolução: ${r.dataDevolucao}.`,
          tipo: 'aprovado',
          data: r.dataSolicitacao,
          lida: lidas.includes(idAprov)
        });

        // Verifica atraso ou vencimento próximo
        if (r.dataDevolucao) {
          const [dia, mes, ano] = r.dataDevolucao.split('/').map(Number);
          const dataDev = new Date(ano, mes - 1, dia);
          const diffDias = Math.ceil((dataDev.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));

          if (diffDias < 0) {
            const idAtraso = `atraso_${r.id}`;
            lista.push({
              id: idAtraso,
              titulo: 'Livro em Atraso!',
              mensagem: `O livro "${r.livroTitulo}" venceu em ${r.dataDevolucao}. Realize a devolução.`,
              tipo: 'atraso',
              data: r.dataDevolucao,
              lida: lidas.includes(idAtraso)
            });
          } else if (diffDias <= 2) {
            const idAviso = `aviso_${r.id}`;
            lista.push({
              id: idAviso,
              titulo: 'Prazo quase vencendo',
              mensagem: `Faltam ${diffDias} dia(s) para devolver "${r.livroTitulo}".`,
              tipo: 'aviso',
              data: r.dataDevolucao,
              lida: lidas.includes(idAviso)
            });
          }
        }
      } else if (r.status === 'Recusada') {
        const idRec = `rec_${r.id}`;
        lista.push({
          id: idRec,
          titulo: 'Solicitação Recusada',
          mensagem: `Seu pedido para "${r.livroTitulo}" não foi aprovado pelo administrador.`,
          tipo: 'recusado',
          data: r.dataSolicitacao,
          lida: lidas.includes(idRec)
        });
      }
    }

    return lista;
  });

  naoLidasCount = computed(() =>
    this.minhasNotificacoes().filter(n => !n.lida).length
  );

  marcarTodasComoLidas(): void {
    const todosIds = this.minhasNotificacoes().map(n => n.id);
    const unicos = Array.from(new Set([...this.idsLidos(), ...todosIds]));
    localStorage.setItem(this.STORAGE_LIDAS, JSON.stringify(unicos));
    this.idsLidos.set(unicos);
  }
}