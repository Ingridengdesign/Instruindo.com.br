import { Component, OnInit } from '@angular/core';
import { Observable, of } from 'rxjs';


import { SolicitacaoService } from 'src/app/service/solicitacao.service';
import { AuthService } from 'src/app/service/auth-service.service';

@Component({
  selector: 'app-solicitacoes-pendentes',
  templateUrl: './solicitacoes-pendentes.component.html',
  styleUrls: ['./solicitacoes-pendentes.component.scss']
})
export class SolicitacoesPendentesComponent implements OnInit {

  public solicitacoes: any[] = [];
  public isLoadingSolicitacoes: boolean = true;
  public userRole: string = 'DESCONHECIDO';

  constructor(
    private solicitacaoService: SolicitacaoService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.userRole = this.authService.getRole();
    this.carregarSolicitacoes();
  }


  carregarSolicitacoes(): void {
    let obsSolicitacoes: Observable<any>;
    if (this.userRole === 'ROLE_PROFESSOR') {
      obsSolicitacoes = this.solicitacaoService.getSolicitacoesProfessor();
    } else {
      obsSolicitacoes = this.solicitacaoService.getSolicitacoesAluno();
    }

    this.isLoadingSolicitacoes = true;
    obsSolicitacoes.subscribe(
      (response: any[]) => {
        const solicitacoesFormatadas = response.map(sol => this.formatarDatasArray(sol.dataSolicitacao, sol));

        if (this.userRole === 'ROLE_PROFESSOR') {

          this.solicitacoes = solicitacoesFormatadas.filter(sol => sol.status === 'PENDENTE');
        } else {

          this.solicitacoes = solicitacoesFormatadas;
        }
        this.isLoadingSolicitacoes = false;
      },
      (error) => {
        console.error('Erro ao buscar solicitações:', error);
        this.solicitacoes = [];
        this.isLoadingSolicitacoes = false;
      }
    );
  }


  onResponder(id: number, acao: 'ACEITAR' | 'RECUSAR'): void {

    this.solicitacaoService.responderSolicitacao(id, acao).subscribe(
      (response) => {
        console.log('Resposta enviada:', response);
        // Sucesso! Recarrega a lista para remover o item
        this.carregarSolicitacoes();
      }, (error) => {
        console.error('Erro ao responder solicitação:', error);

      }
    );
  }

  getChipColor(status: string): string {
    switch (status) {
      case 'ACEITA': return 'primary';
      case 'PENDENTE': return 'accent';
      case 'RECUSADA': return 'warn';
      default: return '';
    }
  }

  private formatarDatasArray(
    dataValor: any,
    objetoInteiro: any,
    campoData: string = 'dataSolicitacao',

  ): any {
    let dataLimpa = null;
    if (Array.isArray(dataValor) && dataValor.length >= 5) {
      const d = new Date(dataValor[0], dataValor[1] - 1, dataValor[2], dataValor[3], dataValor[4], (dataValor[5] || 0));
      if (!isNaN(d.getTime())) { dataLimpa = d.toISOString(); }
    } else if (typeof dataValor === 'string') {
      dataLimpa = dataValor;
    }
    return {
      ...objetoInteiro,
      [campoData]: dataLimpa
    };
  }

  public getInitials(name: string): string {
    if (!name) return '?';
    const names = name.split(' ');
    const firstInitial = names[0] ? names[0][0] : '';
    const lastInitial = names.length > 1 ? names[names.length - 1][0] : '';
    return `${firstInitial}${lastInitial}`.toUpperCase();
  }
}
