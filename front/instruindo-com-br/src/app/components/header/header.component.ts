// src/app/components/header/header.component.ts

import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/service/auth-service.service';
import { HeaderService } from 'src/app/service/header.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {

  // 1. A variável de busca continua a mesma
  public searchQuery: string = '';

  // 2. Não precisamos mais do @ViewChild
  // @ViewChild(MatMenuTrigger) ... (REMOVIDO)

  constructor(
    private headerService: HeaderService,
    private authService: AuthService,
    private router: Router
  ) {
    // 3. Removemos a lógica de 'isLoggedIn' do construtor
  }

  // 4. (CORREÇÃO DO BUG): Transformamos 'isLoggedIn' em um "getter".
  // Isso força o Angular a verificar o status do login em CADA
  // ciclo de detecção de mudança, atualizando a UI instantaneamente.
  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get showSearchBar(): boolean {
    return this.headerService.showSearchBar;
  }


  public onSearch(): void {
    if (!this.searchQuery || this.searchQuery.trim() === '') {
      return;
    }

    this.router.navigate(['/search'], {
      queryParams: { q: this.searchQuery }
    });
  }

  public logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
