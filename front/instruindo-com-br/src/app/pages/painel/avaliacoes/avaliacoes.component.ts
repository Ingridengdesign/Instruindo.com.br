// src/app/pages/painel/avaliacoes-recebidas/avaliacoes-recebidas.component.ts

import { Component, OnInit } from '@angular/core';
// (Vamos assumir que o PerfilService.getPerfil() do Professor retorna as avaliações)
import { PerfilService } from 'src/app/service/perfil.service';

@Component({
  selector: 'app-avaliacoes',
  templateUrl: './avaliacoes.component.html',
  styleUrls: ['./avaliacoes.component.scss']
})
export class AvaliacoesComponent implements OnInit {

  public avaliacoes: any[] = [];
  public isLoading: boolean = true;

  constructor(private perfilService: PerfilService) { }

  ngOnInit(): void {
    this.isLoading = true;
    // (Assumindo que o getPerfil() é a melhor forma de pegar os dados do professor logado)
    this.perfilService.getPerfil().subscribe(
      (perfil: any) => {
        // (O backend já nos dá a lista de avaliações dentro do perfil)
        this.avaliacoes = perfil.avaliacoes || [];
        this.isLoading = false;
      },
      (error) => {
        console.error('Erro ao carregar avaliações:', error);
        this.isLoading = false;
      }
    );
  }

  // (Helper copiado do perfil-professor.component.ts)
  public getInitials(name: string): string {
    if (!name) return '?';
    const names = name.split(' ');
    const firstInitial = names[0] ? names[0][0] : '';
    const lastInitial = names.length > 1 ? names[names.length - 1][0] : '';
    return `${firstInitial}${lastInitial}`.toUpperCase();
  }
}
