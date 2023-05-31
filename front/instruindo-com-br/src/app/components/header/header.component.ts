import { Component, ViewChild  } from '@angular/core';
import { MatMenuTrigger } from '@angular/material/menu';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/service/auth-service.service';
import { HeaderService } from 'src/app/service/header.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {



  @ViewChild(MatMenuTrigger)
  trigger!: MatMenuTrigger;

  someMethod() {
    this.trigger.openMenu();
  }

  searchQuery?: string;

  isLoggedIn = false;


  constructor(private headerService: HeaderService, private route: ActivatedRoute, private authService: AuthService, private router: Router) {

    this.isLoggedIn = this.authService.isLoggedIn();
   }



  get showSearchBar(): boolean {
    return this.headerService.showSearchBar;
  }

  logout() {
    // Chame a função de logout do serviço de autenticação
    this.authService.logout();

    // Redirecione para a página inicial ou outra página adequada após o logout
    this.router.navigate(['/']);
  }

}
