import { MatDialog } from '@angular/material/dialog';
// src/app/pages/painel/painel.component.ts
// (VERSÃO FINAL E COMPLETA - O "MAESTRO")

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { AuthService } from 'src/app/service/auth-service.service';
import { SolicitacaoService } from 'src/app/service/solicitacao.service';
import { AgendaService } from 'src/app/service/agenda.service';
import { PerfilService } from 'src/app/service/perfil.service'; // (RF13)
import { MatCalendarCellCssClasses } from '@angular/material/datepicker';
import { forkJoin, Observable } from 'rxjs'; // (Importa Observable)
import { HistoricoService } from 'src/app/service/historico.service';
import { AvaliacaoModalComponent } from './avaliacao-modal/avaliacao-modal.component';

@Component({
  selector: 'app-painel',
  templateUrl: './painel.component.html',
  styleUrls: ['./painel.component.css']
})
export class PainelComponent implements OnInit {

  // --- Propriedades do Perfil (RF13) ---
  public perfilForm: FormGroup;
  public hidePassword = true;

  // --- Propriedades do Painel (Role e Pedidos RF09) ---
  public userRole: string = 'DESCONHECIDO';
  public solicitacoes: any[] = [];
  public isLoadingSolicitacoes: boolean = true;

  // --- Propriedades da Agenda (RF14) ---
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

  // 2. NOVAS Propriedades para HISTÓRICO (RF11/12)
  public historicoAulas: any[] = [];
  public isLoadingHistorico: boolean = true;

  public options: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private solicitacaoService: SolicitacaoService,
    private agendaService: AgendaService,
    private perfilService: PerfilService,
    private historicoService: HistoricoService,
    public dialog: MatDialog
  ) {
    // 4. Inicializamos todos os formulários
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
  }

  ngOnInit(): void {
    this.userRole = this.authService.getRole();
    this.carregarPerfil();
    this.carregarHistorico(); // 5. NOVO: Carregamos o histórico

    if (this.userRole === 'ROLE_PROFESSOR') {
      this.carregarSolicitacoesProfessor(); // (RF09)
      this.carregarAgendaProfessor(); // (RF14)
    } else if (this.userRole === 'ROLE_ALUNO') {
      // TODO: Carregar solicitações DO ALUNO
      this.isLoadingSolicitacoes = false;
      this.isLoadingAgenda = false;
    } else {
      this.isLoadingSolicitacoes = false;
      this.isLoadingAgenda = false;
    }
  }

  // --- MÉTODOS DE SOLICITAÇÃO (RF09) ---

  carregarSolicitacoesProfessor(): void {
    this.isLoadingSolicitacoes = true;
    this.solicitacaoService.getSolicitacoesProfessor().subscribe(
      (response: any[]) => {
        const solicitacoesFormatadas = response.map(sol => this.formatarDatasArray(sol.dataSolicitacao, sol));
        this.solicitacoes = solicitacoesFormatadas.filter(sol => sol.status === 'PENDENTE');
        this.isLoadingSolicitacoes = false;
      }, (error) => {
        console.error('Erro ao buscar solicitações:', error);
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

  // --- MÉTODOS DE AGENDA (RF14) ---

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

  // --- MÉTODOS DE BLOQUEIO (RF14) ---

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

  // --- MÉTODOS DE PERFIL (RF13) ---

  // src/app/pages/painel/painel.component.ts

  // (Substitua o seu método 'carregarPerfil' por este)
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
      return; // Não faz nada se o role for desconhecido
    }

    obsHistorico.subscribe(
      (response: any[]) => {
        // "Limpamos" as datas, assumindo que o backend envia o array "feio"
        // TODO: Verifique o nome real do campo de data no log (ex: 'dataHoraAula')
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

  /**
   * (RF11/12 - Parte 2)
   * Chamado pelo botão "Avaliar"
   */
  // src/app/pages/painel/painel.component.ts

  // (Substitua o seu método 'abrirModalAvaliacao' por este)
  abrirModalAvaliacao(aula: any): void {
    console.log('Abrindo modal para avaliar a aula:', aula);

    // ATENÇÃO: Verifique o nome do ID da aula no seu log "Histórico"
    // (É 'idAula', 'idAgendamento' ou 'id'?)
    const idAulaParaAvaliar = aula.idAula; // <-- Verifique este nome

    const dialogRef = this.dialog.open(AvaliacaoModalComponent, {
      width: '450px',
      data: {
        idAula: idAulaParaAvaliar,

        // --- A CORREÇÃO ESTÁ AQUI ---
        // A propriedade DEVE ser 'userRole' (como o modal espera)
        // e não 'role' (como eu escrevi antes)
        userRole: this.userRole
        // -------------------------
      }
    });

    dialogRef.afterClosed().subscribe(sucesso => {
      if (sucesso) {
        // Se a avaliação foi enviada (o modal devolveu 'true'),
        // recarregamos o histórico.
        this.carregarHistorico();
      }
    });
  }

  // --- MÉTODOS AUXILIARES (Helpers) ---

  // (Helper para o formulário de agenda)
  get diasFormArray() {
    return this.disponibilidadeForm.get('dias') as FormArray;
  }

  // (Helper para o formulário de agenda)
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

  // (Helper para o calendário do professor)
  dateClassAulas = (date: Date): MatCalendarCellCssClasses => {
    const dataString = this.formatarData(date);
    if (this.diasComAulas.has(dataString)) {
      return 'dia-com-aula';
    }
    return '';
  }

  // (Helper para o calendário do professor)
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

  // --- "Tradutores" de Formato ---

  // (Usado para formatar datas para o calendário e 'onDiaCalendarioSelecionado')
  private formatarData(date: Date): string {
    if (!date) { return ''; }
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  // (Tradutor para preencher o formulário de agenda)
  private javaTimeToHtmlTime(javaTime: number[]): string {
    if (!javaTime || javaTime.length < 2) return '';
    const hora = javaTime[0].toString().padStart(2, '0');
    const minuto = javaTime[1].toString().padStart(2, '0');
    return `${hora}:${minuto}`;
  }

  // (Tradutor para salvar o formulário de agenda)
  private htmlTimeToJavaTime(htmlTime: string): number[] {
    if (!htmlTime) return [0, 0];
    const [hora, minuto] = htmlTime.split(':').map(Number);
    return [hora, minuto];
  }

  /**
   * NOVO: Tradutor "Defensivo" de Datas
   * Converte os 'arrays' de data "feios" do backend (ex: [2025, 11, 10, ...])
   * para strings ISO que o DatePipe do Angular consegue ler.
   * Usado para 'solicitacoes', 'aulasConfirmadas' e 'bloqueios'.
   */
  private formatarDatasArray(
    dataValor: any,
    objetoInteiro: any,
    campoData: string = 'dataSolicitacao',
    dataValorFim: any = null,
    campoDataFim: string = 'dataHoraFim'
  ): any {

    let dataLimpa = null;
    let dataFimLimpa = null;

    // Processa a data de Início
    if (Array.isArray(dataValor) && dataValor.length >= 5) {
      const d = new Date(dataValor[0], dataValor[1] - 1, dataValor[2], dataValor[3], dataValor[4], (dataValor[5] || 0));
      if (!isNaN(d.getTime())) { dataLimpa = d.toISOString(); }
    } else if (typeof dataValor === 'string') {
      dataLimpa = dataValor; // Já é ISO
    }

    // Processa a data de Fim (se existir, para o Bloqueio)
    if (dataValorFim) {
      if (Array.isArray(dataValorFim) && dataValorFim.length >= 5) {
        const d = new Date(dataValorFim[0], dataValorFim[1] - 1, dataValorFim[2], dataValorFim[3], dataValorFim[4], (dataValorFim[5] || 0));
        if (!isNaN(d.getTime())) { dataFimLimpa = d.toISOString(); }
      } else if (typeof dataValorFim === 'string') {
        dataFimLimpa = dataValorFim;
      }
    }

    // Retorna o objeto "limpo", substituindo os campos
    return {
      ...objetoInteiro,
      [campoData]: dataLimpa,
      [campoDataFim]: dataFimLimpa ? dataFimLimpa : objetoInteiro[campoDataFim] // Só substitui se tivermos dataFim
    };
  }
}
