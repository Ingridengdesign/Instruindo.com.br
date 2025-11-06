// src/app/pages/search/modal/modal.component.ts

import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ProfessorService } from 'src/app/service/professor.service';
import { SolicitacaoService } from 'src/app/service/solicitacao.service';
// 1. IMPORTAÇÃO NECESSÁRIA para o [dateClass]
import { MatCalendarCellCssClasses } from '@angular/material/datepicker';

@Component({
  selector: 'app-modal',
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.css']
})
export class ModalComponent implements OnInit {

  public professor: any;
  public isLoading: boolean = true;
  public isLoadingAgenda: boolean = true;
  public agendaDisponivel: any[] = [];
  public solicitacaoForm: FormGroup;
  public dataSelecionada: Date | null = null; // Agora é 'public'

  // 2. NOVO: Guarda os dias "YYYY-MM-DD" que têm agenda
  public diasComAgenda: Set<string> = new Set<string>();

  constructor(
    private professorService: ProfessorService,
    private solicitacaoService: SolicitacaoService,
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<ModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { id: number }
  ) {
    this.solicitacaoForm = this.fb.group({
      idCategoria: [null, Validators.required],
      horarioSelecionado: [null, Validators.required],
      detalhes: ['']
    });
  }

  ngOnInit(): void {
    this.carregarPerfilDoProfessor();

    // 3. NOVO: Busca os dias disponíveis do mês ATUAL
    const hoje = new Date(); // Ex: 5 de Novembro de 2025
    this.carregarDiasDisponiveis(hoje.getMonth() + 1, hoje.getFullYear());
  }

  carregarPerfilDoProfessor(): void {
    this.isLoading = true;
    this.professorService.getProfessorById(this.data.id).subscribe(
      (response) => {
        this.professor = response;
        this.isLoading = false;
        console.log('Dados do professor carregados:', this.professor);
      },
      (error) => {
        console.error('Erro ao carregar perfil:', error);
        this.isLoading = false;
      }
    );
  }

  // 4. NOVO: Método para buscar os dias disponíveis
  carregarDiasDisponiveis(mes: number, ano: number): void {
    this.isLoadingAgenda = true; // <-- LIGA o loading
    this.diasComAgenda.clear(); // Limpa o Set antigo

    this.professorService.getDiasDisponiveis(this.data.id, mes, ano).subscribe(
      (dias: string[]) => {
        this.diasComAgenda = new Set(dias);
        console.log('Dias com agenda carregados:', this.diasComAgenda);
        this.isLoadingAgenda = false; // <-- DESLIGA o loading
      },
      (error) => {
        console.error('Erro ao carregar dias disponíveis:', error);
        this.isLoadingAgenda = false; // <-- DESLIGA o loading (em erro)
      }
    );
  }

  // 5. NOVO: A função "mágica" que vai "pintar" o calendário
  // (O HTML vai chamar esta função para cada célula de dia)
  dateClass = (date: Date): MatCalendarCellCssClasses => {
    const dataString = this.formatarData(date); // Converte para "YYYY-MM-DD"

    // Se a data (ex: "2025-11-10") ESTIVER no nosso Set...
    if (this.diasComAgenda.has(dataString)) {
      return 'dia-disponivel'; // ...retorna o nome da classe CSS
    }
    return '';
  }

  // (Esta função foi corrigida e já existe)
  onDataSelecionada(data: Date): void {
    this.dataSelecionada = data;
    this.agendaDisponivel = [];
    this.solicitacaoForm.get('horarioSelecionado')?.reset();

    const dataFormatada = this.formatarData(data);
    console.log('Buscando agenda para:', dataFormatada);

    // Chama o endpoint de HORÁRIOS (o que já funcionava)
    this.professorService.getAgendaPublica(this.professor.idProfessor, dataFormatada).subscribe(
      (horarios) => {
        this.agendaDisponivel = horarios;
        console.log('Horários disponíveis:', horarios);
      },
      (error) => {
        console.error('Erro ao buscar agenda:', error);
      }
    );
  }

  // (Esta função já existe)
  enviarSolicitacao(): void {
    if (this.solicitacaoForm.invalid || !this.dataSelecionada) {
      console.error('Formulário inválido ou data não selecionada.');
      this.solicitacaoForm.markAllAsTouched();
      return;
    }

    const form = this.solicitacaoForm.value;
    const [hora, minuto] = form.horarioSelecionado.split(':');
    this.dataSelecionada.setHours(parseInt(hora), parseInt(minuto));

    const dto = {
      idProfessor: this.professor.idProfessor,
      idCategoria: form.idCategoria,
      dataSolicitacao: this.dataSelecionada.toISOString(),
      detalhes: form.detalhes
    };

    console.log('Enviando DTO de solicitação:', dto);

    this.solicitacaoService.criarSolicitacao(dto).subscribe(
      (response) => {
        console.log('Solicitação criada!', response);
        this.dialogRef.close(true);
      },
      (error) => {
        console.error('Erro ao criar solicitação:', error);
      }
    );
  }

  // (Esta função já existe)
  private formatarData(date: Date): string {
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
