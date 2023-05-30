import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { SignupComponent } from './pages/signup/signup.component';
import { Signup2Component } from './pages/signup2/signup2.component';
import { Signup3Component } from './pages/signup3/signup3.component';
import { SearchComponent } from './pages/search/search.component';
import { ModalComponent } from './pages/search/modal/modal.component';
import { PainelComponent } from './pages/painel/painel.component';

// Aqui estão os componentes mencionados

const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'signup2', component: Signup2Component },
  { path: 'signup3', component: Signup3Component },
  { path: 'search', component: SearchComponent },
  { path: 'painel', component: PainelComponent },
  { path: 'modal', component: ModalComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
