// src/app/pages/painel/avaliacao-modal/avaliacao-modal.component.ts

import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AvaliacaoService } from 'src/app/service/avaliacao.service';
import { Observable } from 'rxjs';


@Component({
  selector: 'app-avaliacao-modal',
  templateUrl: './avaliacao-modal.component.html',
  styleUrls: ['./avaliacao-modal.component.scss']
})
export class AvaliacaoModalComponent implements OnInit {

  avaliacaoForm: FormGroup;
  isLoading = false;

  // Para o sistema de "estrelas"
  estrelas = [1, 2, 3, 4, 5];
  notaSelecionada = 0;

  constructor(
    private fb: FormBuilder,
    private avaliacaoService: AvaliacaoService,
    // (MAT_DIALOG_DATA) Injeta os dados que o "pai" (PainelComponent) nos enviou
    @Inject(MAT_DIALOG_DATA) public data: { idAula: number, role: string },
    // (MatDialogRef) É o "controlo remoto" para fechar este modal
    public dialogRef: MatDialogRef<AvaliacaoModalComponent>
  ) {
    // Inicializa o formulário (DTOs do RF11/12)
    this.avaliacaoForm = this.fb.group({
      nota: [null, [Validators.required, Validators.min(1)]],
      comentario: ['']
    });
  }

  ngOnInit(): void {
    console.log('Modal de Avaliação aberto para:', this.data);
  }

  // Chamado pelo botão "Enviar"
  enviarAvaliacao(): void {
    if (this.avaliacaoForm.invalid) {
      return;
    }

    this.isLoading = true;
    const formValues = this.avaliacaoForm.value;
    const idAula = this.data.idAula;

    let obsAvaliacao: Observable<any>;

    // Decide qual *endpoint* chamar (Aluno ou Professor)
    if (this.data.role === 'ROLE_ALUNO') {
      console.log('Enviando avaliação de ALUNO...', formValues);
      obsAvaliacao = this.avaliacaoService.avaliarAulaAluno(idAula, formValues);

    } else if (this.data.role === 'ROLE_PROFESSOR') {
      console.log('Enviando avaliação de PROFESSOR...', formValues);
      obsAvaliacao = this.avaliacaoService.avaliarAulaProfessor(idAula, formValues);

    } else {
      console.error('Role desconhecido, não é possível avaliar.');
      this.isLoading = false;
      return;
    }

    // Executa a chamada POST
    obsAvaliacao.subscribe(
      (response) => {
        console.log('Avaliação enviada com sucesso!', response);
        this.isLoading = false;
        // Fecha o modal e devolve "true" (sucesso)
        this.dialogRef.close({
          sucesso: true,
          idAula: this.data.idAula,
          role: this.data.role,
          avaliacao: this.avaliacaoForm.value // { nota: 5, comentario: '...' }
        });
      },
      (error) => {
        console.error('Erro ao enviar avaliação:', error);
        this.isLoading = false;
        // TODO: Mostrar um snackbar de erro
        this.dialogRef.close(false); // Fecha o modal com "falso" (falha)
      }
    );
  }

  // --- Lógica das Estrelas ---

  // Define a nota quando o utilizador clica
  selecionarNota(nota: number): void {
    this.notaSelecionada = nota;
    this.avaliacaoForm.get('nota')?.setValue(nota);
  }

  // Para o 'hover' (passar o rato por cima)
  setHoverNota(nota: number): void {
    this.notaSelecionada = nota;
  }

  // Para quando o rato sai
  limparHover(): void {
    // Volta a mostrar a nota que está guardada no formulário
    this.notaSelecionada = this.avaliacaoForm.get('nota')?.value || 0;
  }

  // Fecha o modal (botão "Cancelar")
  fechar(): void {
    this.dialogRef.close();
  }
}
