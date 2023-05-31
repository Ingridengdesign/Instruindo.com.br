import { Component } from '@angular/core';
import { HeaderService } from 'src/app/service/header.service';


@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {


  materias: string[] = ['Matemática', 'Português', 'Física', 'Redação']

  constructor(private headerService: HeaderService) {}

  ngOnInit() {
    this.headerService.showSearchBar = true;
  }


}
