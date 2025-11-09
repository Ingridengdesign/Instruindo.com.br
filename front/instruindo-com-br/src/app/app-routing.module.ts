import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AuthGuard } from './service/auth.guard';

import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { SignupComponent } from './pages/signup/signup.component';
import { SearchComponent } from './pages/search/search.component';
import { ModalComponent } from './pages/search/modal/modal.component';
import { PainelComponent } from './pages/painel/painel.component';
import { SolicitarResetComponent } from './pages/solicitar-reset/solicitar-reset.component';
import { ResetarSenhaComponent } from './pages/resetar-senha/resetar-senha.component';
import { PerfilProfessorComponent } from './pages/perfil-professor/perfil-professor.component';

const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'solicitar-reset', component: SolicitarResetComponent },
  { path: 'resetar-senha', component: ResetarSenhaComponent },
  { path: 'search', component: SearchComponent },
  {
    path: 'painel',
    component: PainelComponent,
    canActivate: [AuthGuard]
  },
  { path: 'modal', component: ModalComponent },
  { path: 'perfil-professor/:id', component: PerfilProfessorComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
