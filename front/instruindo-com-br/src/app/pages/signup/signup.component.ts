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
  ) { }

  ngOnInit() {
    this.headerService.showSearchBar = false;

    this.firstFormGroup = this.formBuilder.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required]
    });

    // ... dentro do ngOnInit() ...

    this.secondFormGroup = this.formBuilder.group({
      userType: ['', Validators.required], // "aluno" ou "professor"
      studentType: [''], // "aluno-user" ou "aluno-n-user"
      selectedOption: [''], // "option1", "option2"...
      otherRelation: [''],
      birthDate: [''],
      educationLevel: [''], // "Ensino médio", "outro"...
      otherEducationLevel: [''],

      // --- CAMPOS NOVOS PARA O PROFESSOR ---
      precoPorHora: [null, [Validators.required]], // [null] é o valor inicial
      idCategorias: [null, [Validators.required]] // [null] é o valor inicial
    });

    this.thirdFormGroup = this.formBuilder.group({
      summary: ['', Validators.required]
    });
  }

  // Substitua seu método criarConta() por este (VERSÃO FINAL)

  criarConta() {
    // 1. Validar os formulários
    if (this.firstFormGroup.invalid || this.secondFormGroup.invalid) {
      this.firstFormGroup.markAllAsTouched();
      this.secondFormGroup.markAllAsTouched();
      console.error('Formulário (Passo 1 ou 2) inválido.');
      return;
    }

    const userType = this.secondFormGroup.get('userType')?.value;
    if (!userType) {
      console.error('Tipo de usuário (aluno/professor) não foi selecionado.');
      return;
    }

    // 2. Montar o PAYLOAD LIMPO (baseado no DTO do Swagger)
    const form1 = this.firstFormGroup.value;
    const form2 = this.secondFormGroup.value;

    let payload: any;
    let cadastroSubscription: any;

    if (userType.toUpperCase() === 'ALUNO') {
      // Validação do Aluno concluída
      payload = {
        nome: form1.name,
        email: form1.email,
        senha: form1.password
      };

      console.log('Payload Aluno a ser enviado (Limpo):', payload);
      cadastroSubscription = this.signupService.cadastrarAluno(payload);

    } else if (userType.toUpperCase() === 'PROFESSOR') {
      // Validação do Professor (Passo 3)
      if (this.thirdFormGroup.invalid) {
        this.thirdFormGroup.markAllAsTouched();
        console.error('Formulário (Passo 3) inválido para Professor.');
        return;
      }

      // Monta o payload EXATAMENTE como o CadastroProfessorDTO
      payload = {
        nome: form1.name,
        email: form1.email,
        senha: form1.password,
        precoPorHora: form2.precoPorHora,
        idCategorias: form2.idCategorias
        // NOTA: Os outros campos do form2 (birthDate, educationLevel, etc.)
        // E o summary do form3 (this.thirdFormGroup.value.summary)
        // NÃO ESTÃO NO SEU DTO. Se precisar deles no backend, o DTO precisa mudar.
      };

      console.log('Payload Professor a ser enviado (Limpo):', payload);
      cadastroSubscription = this.signupService.cadastrarProfessor(payload);

    } else {
      console.error('Tipo de usuário desconhecido:', userType);
      return;
    }

    // 3. Executar a chamada de CADASTRO
    cadastroSubscription.subscribe({
      next: (response: any) => {
        console.log('Cadastro bem-sucedido:', response);

        // 4. Fazer o LOGIN AUTOMÁTICO
        this.authService.login({
          email: payload.email,
          senha: payload.senha
        }).subscribe({
          next: (loginResponse: any) => {
            console.log('Login automático bem-sucedido:', loginResponse);
            localStorage.setItem('token', loginResponse.token);
            this.authService.setAuthenticated(true);
            this.router.navigate(['painel']);
          },
          error: (loginErr: any) => {
            console.error('Erro no login automático:', loginErr);
            this.router.navigate(['/login']);
          }
        });
      },
      error: (cadastroErr: any) => {
        console.error('Erro no cadastro (verifique o "error" abaixo):', cadastroErr);
        // TODO: Mostrar uma mensagem de erro na tela (ex: "Email já cadastrado")
      }
    });
  }

}
