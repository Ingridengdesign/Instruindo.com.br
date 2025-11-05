// src/app/service/auth.guard.ts

import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';

// Importe seu serviço de autenticação (com o nome correto)
import { AuthService } from './auth-service.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate { // <-- ESTE É O NOME CORRETO DA CLASSE

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): boolean {

    if (this.authService.isLoggedIn()) {
      return true; // SIM, usuário está logado. Pode acessar a rota.
    } else {
      // NÃO, usuário não está logado.
      this.router.navigate(['/login']);
      return false; // NÃO pode acessar a rota.
    }
  }
}
