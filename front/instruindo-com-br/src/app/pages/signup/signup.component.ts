// src/app/pages/signup/signup.component.ts

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/service/auth-service.service';
import { CategoriaService } from 'src/app/service/categoria.service';
import { HeaderService } from 'src/app/service/header.service';
import { SignupService } from 'src/app/service/signup.service';

// (Validador de Senha - copiado do seu 'resetar-senha')
function passwordsMatch(group: FormGroup): ValidationErrors | null {
  const password = group.get('senha')?.value;
  const confirmPassword = group.get('confirmarSenha')?.value;
  return password === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss'] // <-- Atualizado
})
export class SignupComponent implements OnInit {

  public signupForm: FormGroup; // SÓ UM FORMULÁRIO
  public hide = true;
  public isLoading = false;
  public mensagemErro: string | null = null;
  public listaCategorias: any[] = []; // Para o select

  constructor(
    private headerService: HeaderService,
    private signupService: SignupService,
    private categoriaService: CategoriaService,
    private authService: AuthService,
    private fb: FormBuilder, // (Renomeado de 'formBuilder')
    private router: Router
  ) {
    // 1. CRIAMOS O FORMULÁRIO ÚNICO
    this.signupForm = this.fb.group({
      // O 'role' vai ser o nosso botão toggle
      role: ['ALUNO', Validators.required],

      // Passo 1 (Nome mudado de 'name' para 'nome')
      nome: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required, Validators.minLength(6)]],
      confirmarSenha: ['', Validators.required],

      // Passo 2 (Opcionais, só para Professor)
      precoPorHora: [null],
      idCategorias: [[]] // Default como array vazio
    }, {
      validators: passwordsMatch // Validador de senha
    });
  }

  ngOnInit() {
    this.headerService.showSearchBar = false;
    this.carregarCategorias();

    // 2. A "MÁGICA": OUVIR MUDANÇAS NO TOGGLE 'ROLE'
    this.signupForm.get('role')?.valueChanges.subscribe(role => {
      this.updateProfessorValidators(role);
    });
  }

  /**
   * 3. Adiciona/Remove validações obrigatórias dos campos de Professor
   */
  private updateProfessorValidators(role: string): void {
    const precoControl = this.signupForm.get('precoPorHora');
    const categoriasControl = this.signupForm.get('idCategorias');

    if (role === 'PROFESSOR') {
      // Se for professor, adiciona 'required'
      precoControl?.setValidators([Validators.required, Validators.min(1)]);
      categoriasControl?.setValidators([Validators.required]);
    } else {
      // Se for aluno, limpa os validadores e os valores
      precoControl?.clearValidators();
      categoriasControl?.clearValidators();
      precoControl?.reset();
      categoriasControl?.reset();
    }
    // Atualiza o estado do formulário
    precoControl?.updateValueAndValidity();
    categoriasControl?.updateValueAndValidity();
  }

  /**
   * 4. Lógica de 'Criar Conta' Simplificada
   */
  onSubmit() {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.mensagemErro = null;

    const formValues = this.signupForm.value;
    const role = formValues.role;

    // 5. Monta o DTO com base no 'role'
    let payload: any;
    let cadastroSubscription: any;

    // DTO Base (para ambos)
    const payloadBase = {
      nome: formValues.nome,
      email: formValues.email,
      senha: formValues.senha
    };

    if (role === 'ALUNO') {
      payload = payloadBase;
      console.log('Payload Aluno:', payload);
      cadastroSubscription = this.signupService.cadastrarAluno(payload);

    } else if (role === 'PROFESSOR') {
      payload = {
        ...payloadBase,
        precoPorHora: formValues.precoPorHora,
        idCategorias: formValues.idCategorias
      };
      console.log('Payload Professor:', payload);
      cadastroSubscription = this.signupService.cadastrarProfessor(payload);

    } else {
      this.isLoading = false;
      this.mensagemErro = 'Tipo de usuário inválido.';
      return;
    }

    // 6. Chama o Service (Sua lógica de auto-login está perfeita)
    cadastroSubscription.subscribe({
      next: (response: any) => {
        console.log('Cadastro bem-sucedido:', response);
        // Auto-login
        this.authService.login({ email: payload.email, senha: payload.senha })
          .subscribe({
            next: (loginResponse: any) => {
              localStorage.setItem('token', loginResponse.token);
              this.authService.setAuthenticated(true);
              this.isLoading = false;
              this.router.navigate(['painel']);
            },
            error: (loginErr: any) => {
              this.isLoading = false;
              this.router.navigate(['/login']); // Falhou o auto-login, vai pro login
            }
          });
      },
      error: (cadastroErr: any) => {
        console.error('Erro no cadastro:', cadastroErr);
        this.isLoading = false;
        this.mensagemErro = cadastroErr.error?.message || 'Erro ao criar conta. O email já pode estar em uso.';
      }
    });
  }

  // (carregarCategorias e getErrorMessage estão OK)
  carregarCategorias(): void {
    this.categoriaService.getCategorias().subscribe(
      (response) => { this.listaCategorias = response; },
      (error) => { console.error('Erro ao carregar categorias:', error); }
    );
  }

  getErrorMessage() {
    const emailControl = this.signupForm.get('email');
    if (emailControl?.hasError('required')) { return 'Você deve digitar seu email'; }
    return emailControl?.hasError('email') ? 'Esse email não é válido' : '';
  }
}
