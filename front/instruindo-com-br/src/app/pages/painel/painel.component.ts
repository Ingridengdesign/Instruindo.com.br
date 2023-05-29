import { Component, HostListener } from '@angular/core';
import { FormBuilder } from '@angular/forms';

@Component({
  selector: 'app-painel',
  templateUrl: './painel.component.html',
  styleUrls: ['./painel.component.css']
})
export class PainelComponent {

  user = {
    name: 'Nome do Usuário',
    email: 'email@example.com',
    profileStatement: 'Frase de perfil do usuário'
  };

  editing = false;
  hide = true;

  // Função para lidar com o clique no botão de edição
  editProfile() {
    // Aqui você pode implementar a lógica para abrir a página de edição do perfil
    console.log('Editar perfil');
  }

  options = this._formBuilder.group({
    bottom: 0,
    fixed: false,
    top: 0,
  });

  isHeaderHidden = false;
  lastScrollPosition = 0;

  
  constructor(private _formBuilder: FormBuilder) {}

}
