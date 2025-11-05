// src/app/service/signup.service.ts

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SignupService {

  private baseUrl = 'http://localhost:8080';

  constructor(private http: HttpClient) { }

  cadastrarAluno(formDados: any): Observable<any> {
    const url = `${this.baseUrl}/api/cadastro/aluno`;

    // --- A CORREÇÃO ESTÁ AQUI ---
    // Avisamos ao Angular para esperar uma resposta de TEXTO
    return this.http.post(url, formDados, { responseType: 'text' });
  }

  cadastrarProfessor(formDados: any): Observable<any> {
    const url = `${this.baseUrl}/api/cadastro/professor`;

    // --- A CORREÇÃO ESTÁ AQUI TAMBÉM ---
    return this.http.post(url, formDados, { responseType: 'text' });
  }
}
