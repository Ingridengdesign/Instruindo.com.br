// src/app/pages/perfil-professor/perfil-professor.component.ts

import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ProfessorService } from 'src/app/service/professor.service';
import { HeaderService } from 'src/app/service/header.service';

// 1. IMPORTE O MATDIALOG E O SEU MODAL
import { MatDialog } from '@angular/material/dialog';
import { ModalComponent } from '../search/modal/modal.component'; // (Confirme se este é o path correto)

@Component({
  selector: 'app-perfil-professor',
  templateUrl: './perfil-professor.component.html',
  styleUrls: ['./perfil-professor.component.scss']
})
export class PerfilProfessorComponent implements OnInit {

  public professor: any;
  public isLoading: boolean = true;

  constructor(
    private route: ActivatedRoute,
    private professorService: ProfessorService,
    private headerService: HeaderService,
    public dialog: MatDialog // 2. INJETE O MATDIALOG
  ) { }

  ngOnInit(): void {
    // Esconde a barra de busca do header
    this.headerService.showSearchBar = false;

    // Pega o ID da URL (ex: /perfil/123)
    const professorId = this.route.snapshot.paramMap.get('id');

    if (!professorId) {
      console.error('ID do professor não encontrado na URL');
      this.isLoading = false;
      return;
    }

    // Busca os dados do professor
    this.professorService.getProfessorById(Number(professorId)).subscribe(
      (data) => {
        this.professor = data;
        this.isLoading = false;
        console.log('Perfil carregado:', this.professor);
      },
      (error) => {
        console.error('Erro ao carregar perfil:', error);
        this.isLoading = false;
      }
    );
  }

  // 3. (A FUNÇÃO QUE FALTAVA)
  // Este método abre o mesmo modal que a página de busca usa.
  public abrirModalSolicitacao(): void {
    if (!this.professor) return;

    // Usa o ID do professor que já carregamos
    const professorId = this.professor.idProfessor; // (Confirme se 'idProfessor' é o nome correto da propriedade)

    const dialogRef = this.dialog.open(ModalComponent, {
      data: { id: professorId },
      width: '800px', // (Mesma largura do modal da busca)
      autoFocus: false
    });

    dialogRef.afterClosed().subscribe(result => {
      // 'result' será 'true' se a solicitação foi enviada com sucesso
      if (result === true) {
        console.log('Solicitação enviada com sucesso pela página de perfil!');
        // (No futuro, podemos mostrar um Snackbar/Toast aqui)
      }
    });
  }
}
