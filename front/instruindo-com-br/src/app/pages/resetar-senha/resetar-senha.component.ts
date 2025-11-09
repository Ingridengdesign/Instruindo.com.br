// src/app/pages/resetar-senha/resetar-senha.component.ts

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router'; // Para ler a URL e navegar
import { SenhaService } from 'src/app/service/senha.service';

// Função Validadora (para verificar se as senhas coincidem)
function passwordsMatch(group: FormGroup): ValidationErrors | null {
  const password = group.get('novaSenha')?.value;
  const confirmPassword = group.get('confirmarSenha')?.value;
  // Se não coincidirem, retorna um erro 'passwordMismatch'
  return password === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-resetar-senha',
  templateUrl: './resetar-senha.component.html',
  styleUrls: ['./resetar-senha.component.scss']
})
export class ResetarSenhaComponent implements OnInit {

  resetForm: FormGroup;
  isLoading = false;
  token: string | null = null;
  mensagemSucesso: string | null = null;
  mensagemErro: string | null = null;
  hidePassword = true;

  constructor(
    private fb: FormBuilder,
    private senhaService: SenhaService,
    private route: ActivatedRoute, // Para ler o token da URL
    private router: Router // Para navegar para /login
  ) {
    this.resetForm = this.fb.group({
      novaSenha: ['', [Validators.required, Validators.minLength(6)]],
      confirmarSenha: ['', Validators.required]
    }, {
      validators: passwordsMatch // Aplica o nosso validador customizado
    });
  }

  ngOnInit(): void {
    // 1. "Ouve" os parâmetros da URL para apanhar o token
    this.route.queryParamMap.subscribe(params => {
      this.token = params.get('token');
      if (!this.token) {
        this.mensagemErro = 'Token de redefinição inválido ou em falta.';
        this.isLoading = false;
        this.resetForm.disable();
      }
    });
  }

  /**
   * Chamado pelo botão "Salvar Nova Senha"
   */
  enviarNovaSenha(): void {
    if (this.resetForm.invalid || !this.token) {
      this.resetForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.mensagemSucesso = null;
    this.mensagemErro = null;

    // 2. Monta o DTO que o backend espera (ResetarSenhaDTO)
    const dto = {
      token: this.token,
      novaSenha: this.resetForm.value.novaSenha
    };

    // 3. Chama o serviço (POST /api/public/senha/resetar)
    this.senhaService.resetarSenha(dto).subscribe(
      (response: string) => {
        // 4. SUCESSO!
        console.log('Senha redefinida:', response);
        this.mensagemSucesso = response;
        this.isLoading = false;
        this.resetForm.disable();

        // Opcional: Envia o utilizador para o login após 3 segundos
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 3000);
      },
      (error) => {
        // 5. ERRO! (Ex: "Token expirado")
        console.error('Erro ao resetar senha:', error);
        this.mensagemErro = error.error || 'Não foi possível redefinir a sua senha.';
        this.isLoading = false;
      }
    );
  }

  // Helpers para o HTML
  get novaSenha() { return this.resetForm.get('novaSenha'); }
  get confirmarSenha() { return this.resetForm.get('confirmarSenha'); }
}
