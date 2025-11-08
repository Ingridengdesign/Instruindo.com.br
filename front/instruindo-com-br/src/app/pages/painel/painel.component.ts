// src/app/pages/painel/painel.component.ts
// (VERSÃO FINAL, 100% REFATORADA)

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms'; // (Apenas para o 'options' do layout)
import { AuthService } from 'src/app/service/auth-service.service';

@Component({
  selector: 'app-painel',
  templateUrl: './painel.component.html',
  styleUrls: ['./painel.component.css']
})
export class PainelComponent implements OnInit {


  public userRole: string = 'DESCONHECIDO';

  public options: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {

    this.options = this.fb.group({ bottom: 0, fixed: false, top: 0 });
  }


  ngOnInit(): void {
    this.userRole = this.authService.getRole();
  }


}
