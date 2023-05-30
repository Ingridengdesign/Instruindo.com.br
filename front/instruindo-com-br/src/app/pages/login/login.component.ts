import { Component } from '@angular/core';
// import { FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/service/auth-service.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css', './..//pages.css'],
})
export class LoginComponent {

  usuarios = {
    email: 'professor1@example.com',
    senha: 'senha123'
  }

  hide = true;

  // email: FormControl = new FormControl('', [Validators.required, Validators.email]);
  // senha!: string;

  constructor(private authService: AuthService, private router: Router) { }

  enviar(){ 
    // if (this.email.invalid) {
    //   return;
    // }
    this.authService.login(this.usuarios).subscribe(
        (response:any) => {
          console.log(response);
          localStorage.setItem('token', response.token);
          this.router.navigate(['painel']);
        },
        error => {
          // Tratamento de erro
          console.error('Erro no login:', error);
        }
      );
  }

  // getErrorMessage(): any {
  //   if (this.email.hasError('required')) {
  //     return 'Email é obrigatório';
  //   }

  //   return this.email.hasError('email') ? 'Email inválido' : '';
  // }

}
