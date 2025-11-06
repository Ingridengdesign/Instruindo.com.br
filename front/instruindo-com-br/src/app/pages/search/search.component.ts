// src/app/pages/search/search.component.ts

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { ModalComponent } from './modal/modal.component';

// 1. Importe o nosso "conector" de professores
import { ProfessorService } from 'src/app/service/professor.service';

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.css']
})
export class SearchComponent implements OnInit { // Adicionamos 'OnInit'

  // 2. Formulário de Filtros (Reactive Forms)
  filtroForm: FormGroup; // <-- Propriedade que faltava

  // 3. Nossas listas de dados
  todosOsProfessores: any[] = [];
  professoresPaginados: any[] = []; // <-- Propriedade que faltava

  // 4. Nossas categorias (chumbadas)
  categorias = [ // <-- Propriedade que faltava
    { id: 1, nome: 'Matemática' },
    { id: 2, nome: 'Programação' }
  ];

  // 5. Suas variáveis de Paginador
  length = 0;
  pageSize = 9;
  pageIndex = 0;
  pageSizeOptions = [9, 12, 15, 24, 36];
  showFirstLastButtons = true;

  // Suas variáveis de Sidenav
  options = this._formBuilder.group({
    bottom: 0,
    fixed: false,
    top: 0,
  });

  constructor(
    private _formBuilder: FormBuilder,
    public dialog: MatDialog,
    private professorService: ProfessorService // 6. Injetamos o serviço
  ) {
    // 7. Inicializamos o formulário de filtro
    this.filtroForm = this._formBuilder.group({
      idCategoria: [null],
      precoMax: [null],
      notaMin: [null]
    });
  }

  ngOnInit(): void {
    // 8. Buscamos TODOS os professores (sem filtro)
    this.buscar();
  }

  // 9. Método principal de busca
  buscar(): void { // <-- Método que faltava
    const filtros = this.filtroForm.value;
    console.log('Buscando com filtros:', filtros);

    this.professorService.buscarProfessores(filtros).subscribe(
      (response: any[]) => {
        this.todosOsProfessores = response;
        this.length = this.todosOsProfessores.length;
        this.pageIndex = 0;
        this.atualizarPagina();
        console.log('Professores encontrados:', response);
      },
      (error) => {
        console.error('Erro ao buscar professores:', error);
        this.todosOsProfessores = [];
        this.professoresPaginados = [];
        this.length = 0;
      }
    );
  }

  // 10. Lógica de Paginação
  handlePageEvent(e: PageEvent) {
    // (O seu código antigo aqui estava incompleto, este está correto)
    this.pageEvent = e;
    this.length = e.length;
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.atualizarPagina();
  }

  // 11. O "Fatiador" (Slice)
  atualizarPagina(): void {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.professoresPaginados = this.todosOsProfessores.slice(startIndex, endIndex);
  }

  // 12. Abrir o Perfil (CORRIGIDO para aceitar um argumento)
  openDialog(professorId: number): void { // <-- Correção: aceita 'professorId'
    console.log('Abrindo perfil do professor ID:', professorId);


    const dialogRef = this.dialog.open(ModalComponent, {
      data: { id: professorId },
      width: '800px',
      autoFocus: false
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log(`Dialog result: ${result}`);
    });
  }

  // Suas outras funções de paginador
  pageEvent!: PageEvent;
  setPageSizeOptions(setPageSizeOptionsInput: string) {
    if (setPageSizeOptionsInput) {
      this.pageSizeOptions = setPageSizeOptionsInput.split(',').map(str => +str);
    }
  }
}
