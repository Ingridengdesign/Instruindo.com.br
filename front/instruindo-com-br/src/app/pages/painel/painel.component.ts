

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { AuthService } from 'src/app/service/auth-service.service';
import { SolicitacaoService } from 'src/app/service/solicitacao.service';
import { AgendaService } from 'src/app/service/agenda.service';
import { MatCalendarCellCssClasses } from '@angular/material/datepicker';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-painel',
  templateUrl: './painel.component.html',
  styleUrls: ['./painel.component.css']
})
export class PainelComponent implements OnInit {

  user = {
    name: 'Carregando...',
    email: 'Carregando...',
    profileStatement: 'Frase de perfil do usuário'
  };
  editing = false;
  hide = true;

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
    { key: 'SUNDAY', nome: 'Domingo' },
    { key: 'MONDAY', nome: 'Segunda-feira' },
    { key: 'TUESDAY', nome: 'Terça-feira' },
    { key: 'WEDNESDAY', nome: 'Quarta-feira' },
    { key: 'THURSDAY', nome: 'Quinta-feira' },
    { key: 'FRIDAY', nome: 'Sexta-feira' },
    { key: 'SATURDAY', nome: 'Sábado' },
  ];

  public options: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private solicitacaoService: SolicitacaoService,
    private agendaService: AgendaService
  ) {
    this.disponibilidadeForm = this.fb.group({
      dias: this.fb.array(
        this.diasDaSemana.map(dia => this.fb.group({
          idDisponibilidade: [null],
          diaDaSemana: [dia.key],
          nomeDia: [dia.nome],
          ativo: [false],
          horaInicio: [''],
          horaFim: ['']
        }))
      )
    });

    this.bloqueioForm = this.fb.group({
      dataBloqueio: ['', Validators.required],
      horaInicioBloqueio: ['', Validators.required],
      horaFimBloqueio: ['', Validators.required],
      motivo:['']
    });

    this.options = this.fb.group({
      bottom: 0,
      fixed: false,
      top: 0,
    });
  }

  ngOnInit(): void {
    this.userRole = this.authService.getRole();
    this.user.email = this.authService.getUsername();
    this.user.name = this.authService.getUsername();

    if (this.userRole === 'ROLE_PROFESSOR') {
      this.carregarSolicitacoesProfessor();
      this.carregarAgendaProfessor();
    } else if (this.userRole === 'ROLE_ALUNO') {
      this.isLoadingSolicitacoes = false;
      this.isLoadingAgenda = false;
    } else {
      this.isLoadingSolicitacoes = false;
      this.isLoadingAgenda = false;
    }
  }

  carregarSolicitacoesProfessor(): void {
    this.isLoadingSolicitacoes = true;
    this.solicitacaoService.getSolicitacoesProfessor().subscribe(
      (response: any[]) => {
        const solicitacoesFormatadas = response.map(sol => {
          const dataValor = sol.dataSolicitacao;
          if (!dataValor) { return sol; }
          if (Array.isArray(dataValor)) {
            if (dataValor.length < 6 || dataValor[0] === null) {
              return { ...sol, dataSolicitacao: null };
            }
            const dataConvertida = new Date(dataValor[0], dataValor[1] - 1, dataValor[2], dataValor[3], dataValor[4], dataValor[5]);
            if (isNaN(dataConvertida.getTime())) {
              return { ...sol, dataSolicitacao: null };
            }
            return { ...sol, dataSolicitacao: dataConvertida.toISOString() };
          }
          return sol;
        });
        this.solicitacoes = solicitacoesFormatadas.filter(sol => sol.status === 'PENDENTE');
        this.isLoadingSolicitacoes = false;
      },
      (error) => {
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
      },
      (error) => {
        console.error('Erro ao responder solicitação:', error);
      }
    );
  }

  // src/app/pages/painel/painel.component.ts

  // (Substitua o seu método 'carregarAgendaProfessor' por este)
  carregarAgendaProfessor(): void {
    this.isLoadingAgenda = true;
    const obsDisponibilidade = this.agendaService.getDisponibilidade();
    const obsAulasConfirmadas = this.agendaService.getAulasConfirmadas();
    const obsBloqueios = this.agendaService.getBloqueios();

    forkJoin([obsDisponibilidade, obsAulasConfirmadas, obsBloqueios]).subscribe(
      ([disponibilidadeResponse, aulasResponse, bloqueiosResponse]: [any[], any[], any[]]) => {

        // --- Lógica da Disponibilidade (Já funcionava) ---
        this.disponibilidade = disponibilidadeResponse;
        this.preencherFormularioDisponibilidade(this.disponibilidade);

        // --- Lógica das Aulas Confirmadas (Já funcionava) ---
        this.aulasConfirmadas = aulasResponse.map(aula => {
          const dataValor = aula.dataHoraAula;
          let dataLimpa = null;
          if (Array.isArray(dataValor) && dataValor.length >= 6) {
            const dataObj = new Date(dataValor[0], dataValor[1] - 1, dataValor[2], dataValor[3], dataValor[4], dataValor[5]);
            if (!isNaN(dataObj.getTime())) { dataLimpa = dataObj.toISOString(); }
          } else if (typeof dataValor === 'string') { dataLimpa = dataValor; }
          return { ...aula, dataHoraAula: dataLimpa };
        });
        const dias = this.aulasConfirmadas.map(aula => aula.dataHoraAula ? aula.dataHoraAula.split('T')[0] : null).filter(d => d !== null) as string[];
        this.diasComAulas = new Set(dias);

        // --- A CORREÇÃO ESTÁ AQUI (Lógica dos Bloqueios) ---
        // Vamos "limpar" os dados do bloqueio ANTES de os guardar
        this.bloqueios = bloqueiosResponse.map(bloqueio => {
          const inicioValor = bloqueio.dataHoraInicio;
          const fimValor = bloqueio.dataHoraFim;
          let inicioLimpo = null;
          let fimLimpo = null;

          if (Array.isArray(inicioValor) && inicioValor.length >= 5) { // [Y,M,D,H,M]
            const dataObj = new Date(inicioValor[0], inicioValor[1] - 1, inicioValor[2], inicioValor[3], inicioValor[4]);
            if (!isNaN(dataObj.getTime())) { inicioLimpo = dataObj.toISOString(); }
          }
          if (Array.isArray(fimValor) && fimValor.length >= 5) {
            const dataObj = new Date(fimValor[0], fimValor[1] - 1, fimValor[2], fimValor[3], fimValor[4]);
            if (!isNaN(dataObj.getTime())) { fimLimpo = dataObj.toISOString(); }
          }

          return {
            ...bloqueio,
            dataHoraInicio: inicioLimpo, // Substitui o array "feio"
            dataHoraFim: fimLimpo       // Substitui o array "feio"
          };
        });
        console.log('Bloqueios carregados (e formatados):', this.bloqueios);
        // --- FIM DA CORREÇÃO ---

        this.isLoadingAgenda = false;
      },
      (error) => {
        console.error('Erro ao carregar dados da agenda:', error);
        this.isLoadingAgenda = false;
      }
    );
  }

  editProfile() {
    this.editing = !this.editing;
    if (this.editing) {
      console.log('Editando perfil...');
    } else {
      console.log('Salvando perfil...', this.user);
    }
  }

  get diasFormArray() {
    return this.disponibilidadeForm.get('dias') as FormArray;
  }

  private preencherFormularioDisponibilidade(disponibilidades: any[]): void {
    const diasControls = this.diasFormArray.controls as FormGroup[];
    diasControls.forEach(control => control.patchValue({ ativo: false, horaInicio: '', horaFim: '' }));

    for (const dispo of disponibilidades) {
      const diaControl = diasControls.find(
        (c) => c.value.diaDaSemana === dispo.diaDaSemana
      );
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

  salvarDisponibilidade(): void {
    console.log('A salvar disponibilidade...');
    this.isLoadingAgenda = true;

    const formValues = this.diasFormArray.value;
    const payload = formValues
      .filter((dia: any) => dia.ativo === true)
      .map((diaAtivo: any) => {
        return {
          idDisponibilidade: diaAtivo.idDisponibilidade,
          diaDaSemana: diaAtivo.diaDaSemana,
          horaInicio: this.htmlTimeToJavaTime(diaAtivo.horaInicio),
          horaFim: this.htmlTimeToJavaTime(diaAtivo.horaFim)
        };
      });

    console.log('Enviando DTO de Disponibilidade:', payload);

    this.agendaService.atualizarDisponibilidade(payload).subscribe(
      (response) => {
        console.log('Disponibilidade atualizada!', response);
        this.carregarAgendaProfessor();
      },
      (error) => {
        console.error('Erro ao salvar disponibilidade:', error);
        this.isLoadingAgenda = false;
      }
    );
  }

  criarBloqueio(): void {
    if (this.bloqueioForm.invalid) {
      this.bloqueioForm.markAllAsTouched();
      return;
    }

    const form = this.bloqueioForm.value;
    const dataString = form.dataBloqueio;
    const horaInicioString = form.horaInicioBloqueio;
    const horaFimString = form.horaFimBloqueio;

    const dataHoraInicioISO = `${dataString}T${horaInicioString}:00`;
    const dataHoraFimISO = `${dataString}T${horaFimString}:00`;

    const payload = {
      dataHoraInicio: dataHoraInicioISO,
      dataHoraFim: dataHoraFimISO,
      motivo: form.motivo
    };

    console.log('Enviando DTO de Bloqueio (Corrigido):', payload);

    this.agendaService.criarBloqueio(payload).subscribe(
      (response) => {
        console.log('Bloqueio criado:', response);
        this.bloqueioForm.reset();
        this.carregarAgendaProfessor();
      },
      (error) => {
        console.error('Erro ao criar bloqueio:', error);
      }
    );
  }

  // src/app/pages/painel/painel.component.ts

  // (Substitua o seu método 'apagarBloqueio' por este)
  apagarBloqueio(id: number): void {
    console.log('A apagar bloqueio ID:', id);
    this.agendaService.apagarBloqueio(id).subscribe(
      (response) => {
        console.log('Bloqueio apagado:', response);

        // --- A CORREÇÃO ESTÁ AQUI ---
        // O seu log 'GET' mostrou que a propriedade é 'id'
        this.bloqueios = this.bloqueios.filter(b => b.id !== id);
        // -------------------------
      },
      (error) => {
        console.error('Erro ao apagar bloqueio:', error);
      }
    );
  }

  dateClassAulas = (date: Date): MatCalendarCellCssClasses => {
    const dataString = this.formatarData(date);
    if (this.diasComAulas.has(dataString)) {
      return 'dia-com-aula';
    }
    return '';
  }

  private formatarData(date: Date): string {
    if (!date) { return ''; }
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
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
    console.log('Aulas encontradas para este dia:', this.aulasDoDiaSelecionado);
  }
}
