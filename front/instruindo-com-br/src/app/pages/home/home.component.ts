import { Component } from '@angular/core';
import { HeaderService } from 'src/app/service/header.service';


@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {

  // Lista de matérias para o *ngFor (do seu screenshot antigo)
  public materias = ['Matemática', 'Português', 'Física', 'Redação'];

  constructor(private headerService: HeaderService) { }

  /**
   * Método Helper para traduzir o nome da matéria em um ícone do Material.
   */
  public getIconForMateria(materia: string): string {

    // Converte para minúsculo para evitar erros (ex: "Física" vs "física")
    switch (materia.toLowerCase()) {
      case 'matemática':
        return 'calculate'; // Ícone de calculadora
      case 'português':
        return 'translate'; // Ícone de tradução/linguagem
      case 'redação':
        return 'edit'; // Ícone de lápis/edição
      case 'física':
        return 'science'; // Ícone de béquer
      case 'química':
        return 'science';
      case 'história':
        return 'public'; // Ícone de globo
      case 'geografia':
        return 'map'; // Ícone de mapa

      // Um ícone padrão caso a matéria não seja encontrada
      default:
        return 'school'; // Ícone de chapéu de formatura
    }
  }
}
