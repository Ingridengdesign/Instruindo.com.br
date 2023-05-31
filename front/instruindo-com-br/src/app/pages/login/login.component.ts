import { Component } from '@angular/core';
// import { FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/service/auth-service.service';
import { HeaderService } from 'src/app/service/header.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css', './..//pages.css'],
})
export class LoginComponent {

  showSearchBar: boolean = true;

  email: string = '';
  senha: string = '';

  usuarios = {
    email: 'professor1@example.com',
    senha: 'senha123'
  }

  hide = true;


  constructor(private headerService: HeaderService, private authService: AuthService, private router: Router, ) { }

  ngOnInit() {
    this.headerService.showSearchBar = false;
  }

  enviar(){

    const usuarios = {
      email: this.email,
      senha: this.senha
    };

    this.authService.login(usuarios).subscribe(
        (response:any) => {
          console.log(response);
          localStorage.setItem('token', response.token);
          this.authService.setAuthenticated(true);
          this.router.navigate(['painel']);
        },
        error => {
          // Tratamento de erro
          console.error('Erro no login:', error);
        }
      );
  }


}
