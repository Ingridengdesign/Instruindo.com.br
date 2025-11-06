import { MatDialog } from '@angular/material/dialog';

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { AuthService } from 'src/app/service/auth-service.service';
import { SolicitacaoService } from 'src/app/service/solicitacao.service';
import { AgendaService } from 'src/app/service/agenda.service';
import { PerfilService } from 'src/app/service/perfil.service';
import { MatCalendarCellCssClasses } from '@angular/material/datepicker';
import { forkJoin, Observable } from 'rxjs';
import { HistoricoService } from 'src/app/service/historico.service';
import { AvaliacaoModalComponent } from './avaliacao-modal/avaliacao-modal.component';
import { RelatorioService } from 'src/app/service/relatorio.service';

@Component({
  selector: 'app-painel',
  templateUrl: './painel.component.html',
  styleUrls: ['./painel.component.css']
})
export class PainelComponent implements OnInit {


  public perfilForm: FormGroup;
  public hidePassword = true;

  public userRole: string = 'DESCONHECIDO';
  public solicitacoes: any[] = [];
  public isLoadingSolicitacoes: boolean = true;

  public disponibilidade: any[] = [];
  public aulasConfirmadas: any[] = [];
  public isLoadingAgenda: boolean = true;
  public diasComAulas: Set<string> = new Set<string>();
  public bloqueios: any[] = [];
  public bloqueioForm: FormGroup;
  public aulasDoDiaSelecionado: any[] = [];
  public disponibilidadeForm: FormGroup;
  public diasDaSemana = [
    { key: 'SUNDAY', nome: 'Domingo' }, { key: 'MONDAY', nome: 'Segunda-feira' },
    { key: 'TUESDAY', nome: 'Terça-feira' }, { key: 'WEDNESDAY', nome: 'Quarta-feira' },
    { key: 'THURSDAY', nome: 'Quinta-feira' }, { key: 'FRIDAY', nome: 'Sexta-feira' },
    { key: 'SATURDAY', nome: 'Sábado' },
  ];

  public listaCategorias = [
    { id: 1, nome: 'Matemática' },
    { id: 2, nome: 'Programação' }
  ];

  public historicoAulas: any[] = [];
  public isLoadingHistorico: boolean = true;

  public relatorioForm: FormGroup;
  public relatorioData: any = null;
  public isLoadingRelatorio: boolean = false;
  public relatorioPesquisado: boolean = false;

  public options: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private solicitacaoService: SolicitacaoService,
    private agendaService: AgendaService,
    private perfilService: PerfilService,
    private historicoService: HistoricoService,
    private relatorioService: RelatorioService,
    public dialog: MatDialog
  ) {

    this.perfilForm = this.fb.group({
      nome: ['', Validators.required], email: [{ value: '', disabled: true }], novaSenha: [''],
      idCategorias: [[]], precoPorHora: [null], profileStatement: ['']
    });
    this.perfilForm.disable();

    this.disponibilidadeForm = this.fb.group({
      dias: this.fb.array(
        this.diasDaSemana.map(dia => this.fb.group({
          idDisponibilidade: [null], diaDaSemana: [dia.key], nomeDia: [dia.nome],
          ativo: [false], horaInicio: [''], horaFim: ['']
        }))
      )
    });

    this.bloqueioForm = this.fb.group({
      dataBloqueio: ['', Validators.required], horaInicioBloqueio: ['', Validators.required],
      horaFimBloqueio: ['', Validators.required], motivo: ['']
    });

    this.options = this.fb.group({ bottom: 0, fixed: false, top: 0 });

    this.relatorioForm = this.fb.group({
      dataInicio: ['', Validators.required],
      dataFim: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.userRole = this.authService.getRole();
    this.carregarPerfil();
    this.carregarHistorico();

    if (this.userRole === 'ROLE_PROFESSOR') {
      this.carregarSolicitacoes();
      this.carregarAgendaProfessor();
    } else if (this.userRole === 'ROLE_ALUNO') {
      this.carregarSolicitacoes();
      this.isLoadingAgenda = false;
    } else {

      this.isLoadingSolicitacoes = false;
      this.isLoadingAgenda = false;
    }
  }


  // ... (encontre o método carregarSolicitacoesProfessor) ...

  // --- NOVO MÉTODO UNIFICADO (RF09 e Solicitações do Aluno) ---
  carregarSolicitacoes(): void {

    let obsSolicitacoes: Observable<any>;

    // 1. Decidir qual API chamar: Professor ou Aluno
    if (this.userRole === 'ROLE_PROFESSOR') {
      obsSolicitacoes = this.solicitacaoService.getSolicitacoesProfessor();
    } else if (this.userRole === 'ROLE_ALUNO') {
      obsSolicitacoes = this.solicitacaoService.getSolicitacoesAluno(); // Novo endpoint
    } else {
      this.isLoadingSolicitacoes = false;
      return;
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


  responder(id: number, acao: 'ACEITAR' | 'RECUSAR'): void {
    this.solicitacaoService.responderSolicitacao(id, acao).subscribe(
      (response) => {
        console.log('Resposta enviada:', response);
        this.solicitacoes = this.solicitacoes.filter(sol => sol.idSolicitacao !== id);
      }, (error) => {
        console.error('Erro ao responder solicitação:', error);
      }
    );
  }


  carregarAgendaProfessor(): void {
    this.isLoadingAgenda = true;
    const obsDisponibilidade = this.agendaService.getDisponibilidade();
    const obsAulasConfirmadas = this.agendaService.getAulasConfirmadas();
    const obsBloqueios = this.agendaService.getBloqueios();

    forkJoin([obsDisponibilidade, obsAulasConfirmadas, obsBloqueios]).subscribe(
      ([disponibilidadeResponse, aulasResponse, bloqueiosResponse]: [any[], any[], any[]]) => {

        // 1. Disponibilidade
        this.disponibilidade = disponibilidadeResponse;
        this.preencherFormularioDisponibilidade(this.disponibilidade);

        // 2. Aulas Confirmadas (para "pintar")
        this.aulasConfirmadas = aulasResponse.map(aula => this.formatarDatasArray(aula.dataHoraAula, aula, 'dataHoraAula'));
        const dias = this.aulasConfirmadas
          .map(aula => aula.dataHoraAula ? aula.dataHoraAula.split('T')[0] : null)
          .filter(d => d !== null) as string[];
        this.diasComAulas = new Set(dias);

        // 3. Bloqueios
        this.bloqueios = bloqueiosResponse.map(b => this.formatarDatasArray(b.dataHoraInicio, b, 'dataHoraInicio', b.dataHoraFim, 'dataHoraFim'));
        console.log('Bloqueios carregados (e formatados):', this.bloqueios);

        this.isLoadingAgenda = false;
      },
      (error) => {
        console.error('Erro ao carregar dados da agenda:', error);
        this.isLoadingAgenda = false;
      }
    );
  }

  salvarDisponibilidade(): void {
    this.isLoadingAgenda = true;
    const formValues = this.diasFormArray.value;
    const payload = formValues
      .filter((dia: any) => dia.ativo === true)
      .map((diaAtivo: any) => ({
        idDisponibilidade: diaAtivo.idDisponibilidade,
        diaDaSemana: diaAtivo.diaDaSemana,
        horaInicio: this.htmlTimeToJavaTime(diaAtivo.horaInicio),
        horaFim: this.htmlTimeToJavaTime(diaAtivo.horaFim)
      }));

    this.agendaService.atualizarDisponibilidade(payload).subscribe(
      (response) => {
        console.log('Disponibilidade atualizada!', response);
        this.carregarAgendaProfessor(); // Recarrega
      }, (error) => {
        console.error('Erro ao salvar disponibilidade:', error);
        this.isLoadingAgenda = false;
      }
    );
  }


  criarBloqueio(): void {
    if (this.bloqueioForm.invalid) return this.bloqueioForm.markAllAsTouched();

    const form = this.bloqueioForm.value;
    const dataHoraInicioISO = `${form.dataBloqueio}T${form.horaInicioBloqueio}:00`;
    const dataHoraFimISO = `${form.dataBloqueio}T${form.horaFimBloqueio}:00`;

    const payload = {
      dataHoraInicio: dataHoraInicioISO,
      dataHoraFim: dataHoraFimISO,
      motivo: form.motivo
    };

    this.agendaService.criarBloqueio(payload).subscribe(
      (response) => {
        console.log('Bloqueio criado:', response);
        this.bloqueioForm.reset();
        this.carregarAgendaProfessor(); // Recarrega a lista
      }, (error) => {
        console.error('Erro ao criar bloqueio:', error);
      }
    );
  }

  apagarBloqueio(id: number): void {
    this.agendaService.apagarBloqueio(id).subscribe(
      (response) => {
        console.log('Bloqueio apagado:', response);
        this.carregarAgendaProfessor(); // Recarrega
      }, (error) => {
        console.error('Erro ao apagar bloqueio:', error);
      }
    );
  }

  carregarPerfil(): void {
    this.perfilService.getPerfil().subscribe(
      (perfil) => {
        console.log('Perfil carregado:', perfil);

        // 1. Começamos com os dados "crus"
        const dadosParaFormulario = { ...perfil };

        // 2. Verificamos se o perfil de Professor tem o array de 'categorias' (de Strings)
        if (perfil.categorias && Array.isArray(perfil.categorias)) {

          // 3. "Traduzimos" os Nomes (Strings) de volta para IDs (Numbers)
          // (Ex: ["Matemática", "Programação"] -> [1, 2])
          dadosParaFormulario.idCategorias = perfil.categorias.map((nomeCategoria: string) => {

            // Procura na nossa "fonte da verdade"
            const categoriaEncontrada = this.listaCategorias.find(
              cat => cat.nome === nomeCategoria
            );

            // Se encontrou, retorna o ID; senão, retorna null
            return categoriaEncontrada ? categoriaEncontrada.id : null;

          }).filter((id: number | null) => id !== null); // Filtra os 'nulls'
        }

        // 4. Preenchemos o formulário com os dados "traduzidos"
        // O 'idCategorias' agora é [1, 2], que o <mat-select> entende!
        this.perfilForm.patchValue(dadosParaFormulario);
      },
      (error) => {
        console.error('Erro ao carregar perfil:', error);
        this.perfilForm.patchValue({ email: this.authService.getUsername() });
      }
    );
  }

  toggleEditProfile(): void {
    if (this.perfilForm.disabled) {
      this.perfilForm.enable();
      this.perfilForm.get('email')?.disable();
    } else {
      this.salvarPerfil();
    }
  }

  salvarPerfil(): void {
    if (this.perfilForm.invalid) return console.error('Formulário de perfil inválido.');

    const formValues = this.perfilForm.getRawValue();

    if (formValues.novaSenha === '' || formValues.novaSenha === null) {
      delete formValues.novaSenha;
    }
    delete formValues.email;

    let updateSubscription: Observable<any>;

    if (this.userRole === 'ROLE_ALUNO') {
      const payloadAluno = {
        nome: formValues.nome,
        novaSenha: formValues.novaSenha
      };
      updateSubscription = this.perfilService.updateAluno(payloadAluno);
    } else if (this.userRole === 'ROLE_PROFESSOR') {
      const payloadProfessor = {
        nome: formValues.nome,
        novaSenha: formValues.novaSenha,
        idCategorias: formValues.idCategorias,
        precoPorHora: formValues.precoPorHora
      };
      updateSubscription = this.perfilService.updateProfessor(payloadProfessor);
    } else {
      return console.error('Role desconhecido, não é possível salvar.');
    }

    updateSubscription.subscribe(
      (response) => {
        console.log('Perfil atualizado com sucesso!', response);
        this.perfilForm.disable(); // Desabilita o formulário de novo
      },
      (error) => {
        console.error('Erro ao salvar perfil:', error);
      }
    );
  }

  carregarHistorico(): void {
    this.isLoadingHistorico = true;
    let obsHistorico: Observable<any>;

    if (this.userRole === 'ROLE_PROFESSOR') {
      obsHistorico = this.historicoService.getHistoricoProfessor();
    } else if (this.userRole === 'ROLE_ALUNO') {
      obsHistorico = this.historicoService.getHistoricoAluno();
    } else {
      this.isLoadingHistorico = false;
      return;
    }

    obsHistorico.subscribe(
      (response: any[]) => {

        this.historicoAulas = response.map(aula =>
          this.formatarDatasArray(aula.dataHoraAula, aula, 'dataHoraAula')
        );
        console.log('Histórico de aulas carregado (e formatado):', this.historicoAulas);
        this.isLoadingHistorico = false;
      },
      (error) => {
        console.error('Erro ao buscar histórico:', error);
        this.isLoadingHistorico = false;
      }
    );
  }


  abrirModalAvaliacao(aula: any): void {
    console.log('Abrindo modal para avaliar a aula:', aula);

    const idAulaParaAvaliar = aula.idAula;

    const dialogRef = this.dialog.open(AvaliacaoModalComponent, {
      width: '450px',
      data: {
        idAula: idAulaParaAvaliar,

        userRole: this.userRole

      }
    });

    dialogRef.afterClosed().subscribe(sucesso => {
      if (sucesso) {

        this.carregarHistorico();
      }
    });
  }

  get diasFormArray() {
    return this.disponibilidadeForm.get('dias') as FormArray;
  }

  gerarRelatorio(): void {
    if (this.relatorioForm.invalid) {
      this.relatorioForm.markAllAsTouched();
      return;
    }

    this.isLoadingRelatorio = true;
    this.relatorioData = null;
    this.relatorioPesquisado = false;

    const { dataInicio, dataFim } = this.relatorioForm.value;

    this.relatorioService.getRelatorioAgendamentos(dataInicio, dataFim).subscribe(
      (response: any[]) => {
        this.relatorioData = response;
        this.isLoadingRelatorio = false;
        this.relatorioPesquisado = true;
        console.log('Relatório Gerado:', response);
      },
      (error) => {
        console.error('Erro ao gerar relatório:', error);
        this.isLoadingRelatorio = false;
        this.relatorioPesquisado = true;
      }
    );
  }

  limparRelatorio(): void {
    this.relatorioForm.reset();
    this.relatorioData = null;
    this.relatorioPesquisado = false;
  }


  private preencherFormularioDisponibilidade(disponibilidades: any[]): void {
    const diasControls = this.diasFormArray.controls as FormGroup[];
    diasControls.forEach(control => control.patchValue({ ativo: false, horaInicio: '', horaFim: '' }));

    for (const dispo of disponibilidades) {
      const diaControl = diasControls.find(c => c.value.diaDaSemana === dispo.diaDaSemana);
      if (diaControl) {
        diaControl.patchValue({
          idDisponibilidade: dispo.idDisponibilidade,
          ativo: true,
          horaInicio: this.javaTimeToHtmlTime(dispo.horaInicio),
          horaFim: this.javaTimeToHtmlTime(dispo.horaFim)
        });
      }
    }
  }


  dateClassAulas = (date: Date): MatCalendarCellCssClasses => {
    const dataString = this.formatarData(date);
    if (this.diasComAulas.has(dataString)) {
      return 'dia-com-aula';
    }
    return '';
  }


  onDiaCalendarioSelecionado(data: Date | null): void {
    if (!data) {
      this.aulasDoDiaSelecionado = [];
      return;
    }
    const dataClicada = this.formatarData(data);
    this.aulasDoDiaSelecionado = this.aulasConfirmadas.filter(aula => {
      if (!aula.dataHoraAula) return false;
      return aula.dataHoraAula.startsWith(dataClicada);
    });
  }


  private formatarData(date: Date): string {
    if (!date) { return ''; }
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  }


  private javaTimeToHtmlTime(javaTime: number[]): string {
    if (!javaTime || javaTime.length < 2) return '';
    const hora = javaTime[0].toString().padStart(2, '0');
    const minuto = javaTime[1].toString().padStart(2, '0');
    return `${hora}:${minuto}`;
  }


  private htmlTimeToJavaTime(htmlTime: string): number[] {
    if (!htmlTime) return [0, 0];
    const [hora, minuto] = htmlTime.split(':').map(Number);
    return [hora, minuto];
  }


  private formatarDatasArray(
    dataValor: any,
    objetoInteiro: any,
    campoData: string = 'dataSolicitacao',
    dataValorFim: any = null,
    campoDataFim: string = 'dataHoraFim'
  ): any {

    let dataLimpa = null;
    let dataFimLimpa = null;


    if (Array.isArray(dataValor) && dataValor.length >= 5) {
      const d = new Date(dataValor[0], dataValor[1] - 1, dataValor[2], dataValor[3], dataValor[4], (dataValor[5] || 0));
      if (!isNaN(d.getTime())) { dataLimpa = d.toISOString(); }
    } else if (typeof dataValor === 'string') {
      dataLimpa = dataValor;
    }

    if (dataValorFim) {
      if (Array.isArray(dataValorFim) && dataValorFim.length >= 5) {
        const d = new Date(dataValorFim[0], dataValorFim[1] - 1, dataValorFim[2], dataValorFim[3], dataValorFim[4], (dataValorFim[5] || 0));
        if (!isNaN(d.getTime())) { dataFimLimpa = d.toISOString(); }
      } else if (typeof dataValorFim === 'string') {
        dataFimLimpa = dataValorFim;
      }
    }


    return {
      ...objetoInteiro,
      [campoData]: dataLimpa,
      [campoDataFim]: dataFimLimpa ? dataFimLimpa : objetoInteiro[campoDataFim]
    };
  }

  getChipColor(status: string): string {
    switch (status) {
      case 'ACEITA':
        return 'primary';
      case 'PENDENTE':
        return 'accent';
      case 'RECUSADA':
        return 'warn';
      default:
        return '';
    }
  }
}
