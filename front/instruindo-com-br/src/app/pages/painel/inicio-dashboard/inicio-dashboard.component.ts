// src/app/pages/painel/inicio-dashboard/inicio-dashboard.component.ts

import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/service/auth-service.service'; // (Assumindo que AuthService pode pegar o nome)
import { RelatorioService } from 'src/app/service/relatorio.service';

@Component({
  selector: 'app-inicio-dashboard',
  templateUrl: './inicio-dashboard.component.html',
  styleUrls: ['./inicio-dashboard.component.scss'] // <-- Lembre-se de renomear para .scss
})
export class InicioDashboardComponent implements OnInit {

  public userName: string = '';
  public userRole: string = 'DESCONHECIDO'; // <-- 1. Adicionar o Role
  public isLoading: boolean = true;

  // (Valores de exemplo. No futuro, virão de uma API)
  public stats = {
    solicitadas: 0,
    concluidas: 0,
    avaliacoes: 0,
    novosPedidos: 0
  };

  constructor(
    private authService: AuthService,
    private relatorioService: RelatorioService
  ) {

  }

  ngOnInit(): void {

    this.userName = this.authService.getUsername() || 'Usuário';
    this.userRole = this.authService.getRole();


    if (this.userRole === 'ROLE_PROFESSOR') {
      this.isLoading = true; // Ativa o loading
      this.relatorioService.getDashboardStats().subscribe(
        (data: any) => {
          this.stats = data;
          this.isLoading = false;
        },
        (error) => {
          console.error('Erro ao buscar estatísticas do dashboard:', error);
          this.isLoading = false;
        }
      );
    } else {

      this.isLoading = false;
    }
  }
}
