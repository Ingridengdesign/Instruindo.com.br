// src/app/components/card-display/card-display.component.ts
import { Component, Input, Output, EventEmitter } from '@angular/core';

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

  constructor() { }

  // Retorna uma imagem placeholder (troque pela imagem real se tiver)
  getProfessorImage(): string {
    // Se o professor tiver uma URL de imagem, use-a
    // if (this.professor.urlFoto) { return this.professor.urlFoto; }

    // Senão, usa um placeholder
    return 'https://material.angular.io/assets/img/examples/shiba2.jpg';
  }


  onSolicitarAulaClick(): void {
    // No futuro, isso pode abrir o modal de solicitação
    // Por enquanto, vamos fazer ele abrir o perfil também
    this.solicitarAula.emit(this.professor.idProfessor);
  }
}
