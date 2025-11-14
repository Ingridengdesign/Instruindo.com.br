// src/app/pages/perfil-professor/perfil-professor.component.ts

import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProfessorService } from 'src/app/service/professor.service';
import { HeaderService } from 'src/app/service/header.service';
import { MatDialog } from '@angular/material/dialog';
import { ModalComponent } from '../search/modal/modal.component';
import { AuthService } from 'src/app/service/auth-service.service';

// 1. IMPORTE O CSSCLASSES
import { MatCalendarCellCssClasses } from '@angular/material/datepicker';

@Component({
  selector: 'app-perfil-professor',
  templateUrl: './perfil-professor.component.html',
  styleUrls: ['./perfil-professor.component.scss']
})
export class PerfilProfessorComponent implements OnInit {

  public professor: any;
  public isLoading: boolean = true;
  private professorId: number = 0; // Para guardar o ID

  // 2. ADICIONE AS PROPRIEDADES DO CALENDÁRIO
  public isLoadingAgenda: boolean = true;
  public diasComAgenda: Set<string> = new Set<string>();

  constructor(
    private route: ActivatedRoute,
    private professorService: ProfessorService,
    private headerService: HeaderService,
    public dialog: MatDialog,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.headerService.showSearchBar = false;

    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      // ... (seu 'error' handling)
      return;
    }

    this.professorId = Number(idParam); // Guarda o ID

    // Busca os dados do professor
    this.professorService.getProfessorById(this.professorId).subscribe(
      (data) => {
        this.professor = data;
        this.isLoading = false;
        console.log('Perfil carregado:', this.professor);
      },
      (error) => {
        // ... (seu 'error' handling)
      }
    );

    // 3. BUSCA OS DIAS PARA "PINTAR"
    const hoje = new Date();
    this.carregarDiasDisponiveis(hoje.getMonth() + 1, hoje.getFullYear());
  }

  /**
   * 4. (NOVO) Método para buscar os dias disponíveis (copiado do modal)
   */
  carregarDiasDisponiveis(mes: number, ano: number): void {
    if (!this.professorId) return; // Garante que temos o ID

    this.isLoadingAgenda = true;
    this.diasComAgenda.clear();

    this.professorService.getDiasDisponiveis(this.professorId, mes, ano).subscribe(
      (dias: string[]) => {
        this.diasComAgenda = new Set(dias);
        this.isLoadingAgenda = false;
        console.log('[Perfil] Dias para "pintar":', this.diasComAgenda);
      },
      (error) => {
        console.error('[Perfil] Erro ao carregar dias disponíveis:', error);
        this.isLoadingAgenda = false;
      }
    );
  }

  /**
   * 5. (NOVO) A função que "pinta" o calendário (copiado do modal)
   */
  dateClass = (date: Date): MatCalendarCellCssClasses => {
    const dataString = this.formatarData(date); // "YYYY-MM-DD"
    if (this.diasComAgenda.has(dataString)) {
      return 'dia-disponivel'; // A classe CSS global
    }
    return '';
  }

  /**
   * 6. (NOVO) Helper para formatar a data (copiado do modal)
   */
  private formatarData(date: Date): string {
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  /**
   * (MÉTODO ATUALIZADO)
   * A lógica de abrir o modal (copiado do modal)
   */
  public abrirModalSolicitacao(): void {
    if (!this.professor) return;

    if (this.authService.isLoggedIn()) {
      const dialogRef = this.dialog.open(ModalComponent, {
        data: { id: this.professorId },
        width: '800px',
        autoFocus: false
      });
      // ... (lógica do .afterClosed())
    } else {
      this.router.navigate(['/login']);
    }
  }

  public getInitials(name: string): string {
    if (!name) return '?'; // Retorna '?' se o nome for nulo

    const names = name.split(' ');
    const firstInitial = names[0] ? names[0][0] : '';
    const lastInitial = names.length > 1 ? names[names.length - 1][0] : '';

    return `${firstInitial}${lastInitial}`.toUpperCase();
  }

  private readonly fileBaseUrl = 'http://localhost:8080/api/files/';

  public getProfessorImageUrl(professor: any): string {
    const nomeFicheiro = professor?.nomeFicheiro; // (Use a propriedade correta)

    if (nomeFicheiro) {
      return this.fileBaseUrl + nomeFicheiro;
    }
    return 'https://material.angular.io/assets/img/examples/shiba2.jpg'; // Placeholder
  }
}
