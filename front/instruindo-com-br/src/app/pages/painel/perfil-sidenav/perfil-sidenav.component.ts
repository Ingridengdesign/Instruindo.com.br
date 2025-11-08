// src/app/pages/painel/perfil-sidenav/perfil-sidenav.component.ts

import { Component, OnInit } from '@angular/core'; // 1. Remove Inputs/Outputs
import { FormBuilder, FormGroup, Validators } from '@angular/forms'; // 2. Importa FormBuilder
import { Observable, forkJoin, of } from 'rxjs'; // 3. Importa RxJs

// 4. Importa TODOS os serviços necessários
import { AuthService } from 'src/app/service/auth-service.service';
import { PerfilService } from 'src/app/service/perfil.service';
import { CategoriaService } from 'src/app/service/categoria.service';

@Component({
  selector: 'app-perfil-sidenav',
  templateUrl: './perfil-sidenav.component.html',
  styleUrls: ['./perfil-sidenav.component.css']
})
export class PerfilSidenavComponent implements OnInit {

  // 5. REMOVE @Input - Viram propriedades locais
  public perfilForm: FormGroup;
  public userRole: string = 'DESCONHECIDO';
  public listaCategorias: any[] = [];

  // 6. REMOVE @Output
  // @Output() toggleEdit = new EventEmitter<void>();
  // @Output() salvar = new EventEmitter<void>();

  // (Propriedades locais de UI)
  public isEditing = false;
  public hidePassword = true;

  // 7. Injeta todos os serviços e o FormBuilder
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private perfilService: PerfilService,
    private categoriaService: CategoriaService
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

  /**
   * (Lógica movida do painel.component)
   * Busca Perfil e Categorias (se for professor)
   */
  carregarDadosIniciais(): void {
    const obsPerfil = this.perfilService.getPerfil();
    const obsCategorias = (this.userRole === 'ROLE_PROFESSOR')
      ? this.categoriaService.getCategorias()
      : of([]); // Aluno não precisa carregar

    forkJoin([obsPerfil, obsCategorias]).subscribe(
      ([perfil, categorias]: [any, any[]]) => {
        this.listaCategorias = categorias; // Guarda o "dicionário"
        this.preencherFormularioPerfil(perfil); // Preenche o form
      },
      (error: any) => {
        console.error('Erro ao carregar Perfil ou Categorias:', error);
        // Mesmo em erro, preenche o email e permite edição
        this.perfilForm.patchValue({ email: this.authService.getUsername() });
      }
    );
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
}
