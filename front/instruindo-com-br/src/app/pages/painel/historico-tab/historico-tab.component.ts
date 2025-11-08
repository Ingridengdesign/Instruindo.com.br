// src/app/pages/painel/historico-tab/historico-tab.component.ts
// (VERSÃO FINAL CORRIGIDA PARA O 'ROLE')

import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog'; // Import do Dialog
import { Observable, of } from 'rxjs';

// <-- 1. IMPORTAR O AUTHSERVICE
import { AuthService } from 'src/app/service/auth-service.service';
import { HistoricoService } from 'src/app/service/historico.service';
import { AvaliacaoModalComponent } from '../avaliacao-modal/avaliacao-modal.component';

@Component({
  selector: 'app-historico-tab',
  templateUrl: './historico-tab.component.html',
  styleUrls: ['./historico-tab.component.css']
})
export class HistoricoTabComponent implements OnInit {

  public historicoAulas: any[] = [];
  public isLoadingHistorico: boolean = true;

  // <-- 2. ADICIONAR ESTA PROPRIEDADE
  private userRole: string = 'DESCONHECIDO';

  constructor(
    private historicoService: HistoricoService,
    public dialog: MatDialog,
    // <-- 3. INJETAR O AUTHSERVICE
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    // <-- 4. DEFINIR O ROLE QUANDO O COMPONENTE INICIA
    this.userRole = this.authService.getRole();
    this.carregarHistorico();
  }

  carregarHistorico(): void {
    let obsHistorico: Observable<any>;
    // (O 'this.userRole' agora é pego da propriedade da classe)
    if (this.userRole === 'ROLE_PROFESSOR') {
      obsHistorico = this.historicoService.getHistoricoProfessor();
    } else if (this.userRole === 'ROLE_ALUNO') {
      obsHistorico = this.historicoService.getHistoricoAluno();
    } else {
      obsHistorico = of([]);
    }

    this.isLoadingHistorico = true;
    obsHistorico.subscribe(
      (response: any[]) => {
        this.historicoAulas = response.map((aula: any) => this.formatarDatasArray(aula.dataHoraAula, aula, 'dataHoraAula'));
        this.isLoadingHistorico = false;
      },
      (error: any) => {
        console.error('Erro ao buscar histórico:', error);
        this.isLoadingHistorico = false;
      }
    );
  }

  /**
   * (Lógica movida do painel.component)
   */
  abrirModalAvaliacao(aula: any): void {
    // (Agora 'this.userRole' tem o valor correto, pego no ngOnInit)
    const dialogRef = this.dialog.open(AvaliacaoModalComponent, {
      width: '450px',
      data: { idAula: aula.idAula, role: this.userRole } // Passa o role
    });

    dialogRef.afterClosed().subscribe(resultado => {
      // O 'resultado' agora é o objeto que enviamos (ou 'false' se falhou)
      if (resultado && resultado.sucesso) {

        // Em vez de recarregar, vamos atualizar o array local
        // this.carregarHistorico(); // <-- NÃO FAZEMOS MAIS ISSO

        // 1. Encontra a aula que foi avaliada
        const index = this.historicoAulas.findIndex(a => a.idAula === resultado.idAula);

        if (index !== -1) {
          // 2. Adiciona o objeto da avaliação (ex: { nota: 5 })
          if (resultado.role === 'ROLE_ALUNO') {
            this.historicoAulas[index].avaliacaoAluno = resultado.avaliacao;
          } else if (resultado.role === 'ROLE_PROFESSOR') {
            this.historicoAulas[index].avaliacaoProfessor = resultado.avaliacao;
          }

          // 3. Força o Angular a detectar a mudança (recriando o array)
          this.historicoAulas = [...this.historicoAulas];
        }
      }
    });
  }

  // --- Helper de Data ---
  private formatarDatasArray(
    dataValor: any, objetoInteiro: any, campoData: string,
    dataValorFim: any = null, campoDataFim: string = 'dataHoraFim'
  ): any {
    let dataLimpa = null;
    let dataFimLimpa = null;
    if (Array.isArray(dataValor) && dataValor.length >= 5) {
      const d = new Date(dataValor[0], dataValor[1] - 1, dataValor[2], dataValor[3], dataValor[4], (dataValor[5] || 0));
      if (!isNaN(d.getTime())) { dataLimpa = d.toISOString(); }
    } else if (typeof dataValor === 'string') { dataLimpa = dataValor; }

    if (dataValorFim) {
      if (Array.isArray(dataValorFim) && dataValorFim.length >= 5) {
        const d = new Date(dataValorFim[0], dataValorFim[1] - 1, dataValorFim[2], dataValorFim[3], dataValorFim[4], (dataValorFim[5] || 0));
        if (!isNaN(d.getTime())) { dataFimLimpa = d.toISOString(); }
      } else if (typeof dataValorFim === 'string') { dataFimLimpa = dataValorFim; }
    }
    return {
      ...objetoInteiro,
      [campoData]: dataLimpa,
      [campoDataFim]: dataFimLimpa ? dataFimLimpa : objetoInteiro[campoDataFim]
    };
  }
}
