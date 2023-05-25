import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SignupComponent } from './pages/signup/signup.component';
import { Singup2Component } from './pages/singup2/singup2.component';

const routes: Routes = [
  { path: 'signup', component: SignupComponent },
  { path: 'signup2', component: Singup2Component },


];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
