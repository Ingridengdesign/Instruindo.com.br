// src/app/pages/painel/perfil-sidenav/perfil-sidenav.component.ts

import { Component, ElementRef, OnInit, ViewChild } from '@angular/core'; // 1. Remove Inputs/Outputs
import { FormBuilder, FormGroup, Validators } from '@angular/forms'; // 2. Importa FormBuilder
import { Observable, Subscription, forkJoin, of } from 'rxjs'; // 3. Importa RxJs

// 4. Importa TODOS os serviços necessários
import { AuthService } from 'src/app/service/auth-service.service';
import { PerfilService } from 'src/app/service/perfil.service';
import { CategoriaService } from 'src/app/service/categoria.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-perfil-sidenav',
  templateUrl: './perfil-sidenav.component.html',
  styleUrls: ['./perfil-sidenav.component.scss']
})
export class PerfilSidenavComponent implements OnInit {

  @ViewChild('fileInput') fileInput!: ElementRef;

  public perfilForm: FormGroup;
  public userRole: string = 'DESCONHECIDO';
  public listaCategorias: any[] = [];


  public isEditing = false;
  public hidePassword = true;

  public perfilData: any = null;
  private readonly fileBaseUrl = 'http://localhost:8080/api/files/';

  private perfilSub: Subscription | undefined;
  private categoriasSub: Subscription | undefined;

  private cacheBuster = new Date().getTime();

  // 7. Injeta todos os serviços e o FormBuilder
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private perfilService: PerfilService,
    private categoriaService: CategoriaService,
    private router: Router
  ) {
    // 8. CRIA o formulário aqui (lógica movida do painel.component)
    this.perfilForm = this.fb.group({
      nome: ['', Validators.required],
      email: [{ value: '', disabled: true }],
      novaSenha: [''],
      idCategorias: [[]],
      precoPorHora: [null],
      profileStatement: ['']
    });
    this.perfilForm.disable(); // Começa desabilitado
  }

  // 9. ngOnInit vai buscar os dados
  ngOnInit(): void {
    this.userRole = this.authService.getRole();
    this.carregarDadosIniciais();
  }

  ngOnDestroy(): void {
    // 4. Limpar as inscrições
    this.perfilSub?.unsubscribe();
    this.categoriasSub?.unsubscribe();
  }

  /**
   * (Lógica movida do painel.component)
   * Busca Perfil e Categorias (se for professor)
   */
  carregarDadosIniciais(): void {
    // 5. (MUDANÇA) Ouve o stream 'perfil$'
    this.perfilSub = this.perfilService.perfil$.subscribe(perfil => {
      if (perfil) {
        this.perfilData = perfil;
        this.preencherFormularioPerfil(perfil);
      }
    });

    // Se for professor, carrega as categorias (lógica separada)
    if (this.userRole === 'ROLE_PROFESSOR') {
      this.categoriasSub = this.categoriaService.getCategorias().subscribe(
        (categorias: any[]) => {
          this.listaCategorias = categorias;
        },
        (error: any) => {
          console.error('Erro ao carregar Categorias:', error);
        }
      );
    }

    // 6. (MUDANÇA) Chama o getPerfil() para garantir que o stream
    // (que o painel.component também ouve) seja populado.
    this.perfilService.getPerfil().subscribe({
      error: (err) => {
        console.error('Erro ao carregar Perfil:', err);
        this.perfilForm.patchValue({ email: this.authService.getUsername() });
      }
    });
  }

  // --- MÉTODOS DE AÇÃO (Internos) ---

  /**
   * Chamado pelo clique do botão.
   * Habilita o form ou chama o método de salvar.
   */
  onToggleEdit(): void {
    if (this.perfilForm.disabled) {
      this.perfilForm.enable();
      this.perfilForm.get('email')?.disable(); // Email nunca pode ser editado
      this.isEditing = true;
    } else {
      // O botão agora é "Salvar", então chamamos o método interno
      this.onSalvar();
    }
  }

  /**
   * (Lógica movida do painel.component.salvarPerfil)
   * Executa o POST/PUT para atualizar o perfil
   */
  onSalvar(): void {
    if (this.perfilForm.invalid) {
      console.error('Formulário de perfil inválido.');
      this.perfilForm.markAllAsTouched(); // Mostra os erros
      return;
    }

    const formValues = this.perfilForm.getRawValue();

    if (!formValues.novaSenha) delete formValues.novaSenha;
    delete formValues.email;

    let updateSubscription: Observable<any>;

    if (this.userRole === 'ROLE_ALUNO') {
      const payloadAluno = {
        nome: formValues.nome,
        ...(formValues.novaSenha && { novaSenha: formValues.novaSenha })
      };
      updateSubscription = this.perfilService.updateAluno(payloadAluno);
    } else if (this.userRole === 'ROLE_PROFESSOR') {
      const payloadProfessor = {
        nome: formValues.nome,
        idCategorias: formValues.idCategorias,
        precoPorHora: formValues.precoPorHora,
        ...(formValues.novaSenha && { novaSenha: formValues.novaSenha })
      };
      updateSubscription = this.perfilService.updateProfessor(payloadProfessor);
    } else {
      return console.error('Role desconhecido, não é possível salvar.');
    }

    updateSubscription.subscribe(
      (response: any) => {
        console.log('Perfil atualizado com sucesso!', response);
        this.perfilForm.disable(); // Desabilita o formulário de novo
        this.isEditing = false;
        // (Opcional) Mostrar snackbar de sucesso
      },
      (error: any) => {
        console.error('Erro ao salvar perfil:', error);
        // (Opcional) Mostrar snackbar de erro
      }
    );
  }


  // --- HELPERS (Movidos do painel.component) ---

  private preencherFormularioPerfil(perfil: any): void {
    console.log('Perfil carregado:', perfil);
    const dadosParaFormulario = { ...perfil };

    if (perfil.categorias && Array.isArray(perfil.categorias)) {
      dadosParaFormulario.idCategorias = this.traduzirCategoriasParaIds(perfil.categorias);
    }

    this.perfilForm.patchValue(dadosParaFormulario);
  }

  private traduzirCategoriasParaIds(nomes: string[]): number[] {
    if (!nomes || !this.listaCategorias) return [];

    return nomes.map((nomeCategoria: string) => {
      const categoriaEncontrada = this.listaCategorias.find(
        (cat: any) => cat.nome === nomeCategoria
      );
      return categoriaEncontrada ? categoriaEncontrada.idCategoria : null;
    }).filter((id: number | null) => id !== null);
  }

  public onCancelEdit(): void {
    this.perfilForm.disable(); // Desabilita o form
    this.isEditing = false;

    // Recarrega os dados originais para descartar mudanças
    this.carregarDadosIniciais();
  }

  public onUploadClick(): void {
    // Simula um clique no input de file escondido
    this.fileInput.nativeElement.click();
  }


  public onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      this.perfilService.uploadFoto(file).subscribe(
        (response) => {
          console.log('Foto enviada com sucesso!', response);

          // Chama o getPerfil() para atualizar o stream
          this.perfilService.getPerfil().subscribe(() => {
            // *** A MÁGICA ESTÁ AQUI ***
            // 2. Atualiza o timestamp
            this.cacheBuster = new Date().getTime();
            console.log('Cache buster atualizado:', this.cacheBuster);
          });
        },
        (error) => {
          console.error('Erro ao enviar foto:', error);
          // (Seu erro de 'Connection Reset' provavelmente é
          // o tamanho do arquivo excedendo o limite do Spring Boot)
        }
      );
    }
  }


  public onRemoveFoto(): void {
    if (!confirm('Tem certeza que deseja remover sua foto de perfil?')) {
      return;
    }

    this.perfilService.removerFoto().subscribe(
      (response) => {
        console.log('Foto removida!', response);
        // Recarrega o perfil (que agora virá sem 'fotoUrl')
        // e atualiza o cache buster
        this.perfilService.getPerfil().subscribe(() => {
          this.cacheBuster = new Date().getTime();
        });
      },
      (error) => {
        console.error('Erro ao remover foto:', error);
      }
    );
  }

  /**
   * (CORRIGIDO)
   * Agora adiciona o 'cacheBuster' ao final do URL
   */
  public getProfessorImageUrl(): string {
    const urlDaFoto = this.perfilData?.fotoUrl;

    if (urlDaFoto) {
      // 3. Adiciona o timestamp para "quebrar" o cache do navegador
      return `${urlDaFoto}?v=${this.cacheBuster}`;
    }
    return 'https://material.angular.io/assets/img/examples/shiba2.jpg';
  }

  public onDesativarPerfil(): void {
    // 3. MOSTRAR CONFIRMAÇÃO (MUITO IMPORTANTE!)
    const confirmacao = window.confirm(
      'TEM CERTEZA?\n\nEsta ação irá desativar sua conta. ' +
      'Você perderá o acesso ao painel. Esta ação não pode ser desfeita.'
    );

    if (!confirmacao) {
      return; // Usuário clicou em "Cancelar"
    }

    // 4. CHAMAR O SERVICE
    this.perfilService.desativarPerfil().subscribe(
      (response) => {
        console.log('Perfil desativado com sucesso:', response);

        // 5. FAZER LOGOUT E REDIRECIONAR
        this.authService.logout(); // Limpa o token
        this.router.navigate(['/']); // Envia para a Home
      },
      (error) => {
        console.error('Erro ao desativar perfil:', error);
        // (Aqui você pode mostrar um Snackbar de erro)
      }
    );
  }

}
