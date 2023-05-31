import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/service/auth-service.service';
import { HeaderService } from 'src/app/service/header.service';
import { SignupService } from 'src/app/service/signup.service';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css', './../pages.css']
})
export class SignupComponent implements OnInit {

  hide = true;
  isEditable = false;

  email = new FormControl('', [Validators.required, Validators.email]);

  userType: string;
  studentType: string;
  selectedOption: string;
  educationLevel: string;

  firstFormGroup!: FormGroup;
  secondFormGroup!: FormGroup;
  thirdFormGroup!: FormGroup;
  formValues: any;




  getErrorMessage() {
    if (this.email.hasError('required')) {
      return 'Você deve digitar seu email';
    }

    return this.email.hasError('email') ? 'Esse email não é válido' : '';
  }

  constructor(
    private headerService: HeaderService,
    private signupService: SignupService,
    private authService: AuthService,
    private formBuilder: FormBuilder,
    private router: Router
  ) {
    this.userType = '';
    this.studentType = '';
    this.selectedOption = '';
    this.educationLevel = '';
  }

  ngOnInit() {
    this.headerService.showSearchBar = false;

    this.firstFormGroup = this.formBuilder.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required]
    });

    this.secondFormGroup = this.formBuilder.group({
      userType: ['', Validators.required],
      studentType: [''],
      selectedOption: [''],
      otherRelation: [''],
      birthDate: [''],
      educationLevel: [''],
      otherEducationLevel: ['']
    });

    this.thirdFormGroup = this.formBuilder.group({
      summary: ['', Validators.required]
    });

  }


  criarConta(){

    if (this.firstFormGroup.valid && this.secondFormGroup.valid && this.thirdFormGroup.valid) {
      this.formValues = {
        name: this.firstFormGroup.get('name')?.value,
        birthDate: this.secondFormGroup.get('birthDate')?.value,
        email: this.firstFormGroup.get('email')?.value,
        password: this.firstFormGroup.get('password')?.value,
        userType: this.secondFormGroup.get('userType')?.value,
        educationLevel: this.secondFormGroup.get('educationLevel')?.value
      };

      console.log(this.formValues);

      this.signupService.enviarDados(this.formValues).subscribe(
        (response: any) => {
          console.log(response);
          // Realizar login automático após o cadastro
          this.authService.login({
            email: this.formValues.email,
            senha: this.formValues.password
          }).subscribe(
            (loginResponse: any) => {
              console.log(loginResponse);
              localStorage.setItem('token', loginResponse.token);
              this.authService.setAuthenticated(true); // Definir o usuário como autenticado
              this.router.navigate(['painel']);
            },
            error => {
              console.error('Erro no login automático:', error);
            }
          );
        },
        error => {
          console.error('Erro no cadastro:', error);
        }
      );

    }
  }

}
