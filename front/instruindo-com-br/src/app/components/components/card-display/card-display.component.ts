// src/app/components/card-display/card-display.component.ts
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/service/auth-service.service';

@Component({
  selector: 'app-card-display',
  templateUrl: './card-display.component.html',
  styleUrls: ['./card-display.component.scss']
})
export class CardDisplayComponent {

  @Input() professor: any;

  @Input() hideActions: boolean = false;

  // Emite o ID do professor quando os botões são clicados
  @Output() solicitarAula = new EventEmitter<number>();

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  // Retorna uma imagem placeholder (troque pela imagem real se tiver)
  getProfessorImage(): string {
    // Se o professor tiver uma URL de imagem, use-a
    // if (this.professor.urlFoto) { return this.professor.urlFoto; }

    // Senão, usa um placeholder
    return 'https://material.angular.io/assets/img/examples/shiba2.jpg';
  }


  onSolicitarAulaClick(): void {
    // 4. (A LÓGICA DE VERIFICAÇÃO)
    if (this.authService.isLoggedIn()) {
      // Se está logado, emite o evento (comportamento normal)
      this.solicitarAula.emit(this.professor.idProfessor);
    } else {
      // Se não está logado, redireciona para o login
      this.router.navigate(['/login']);
    }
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
