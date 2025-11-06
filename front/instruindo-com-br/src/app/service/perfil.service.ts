// src/app/service/perfil.service.ts

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PerfilService {

  private baseUrl = 'http://localhost:8080/api/perfil';

  constructor(private http: HttpClient) { }

  /**
   * GET /api/perfil
   * Busca o perfil completo do usuário logado (Aluno ou Professor)
   */
  getPerfil(): Observable<any> {
    // O HttpInterceptor anexa o token
    return this.http.get(this.baseUrl);
  }

  /**
   * PUT /api/perfil/aluno
   * Atualiza o perfil do aluno logado
   */
  updateAluno(dto: any): Observable<any> {
    return this.http.put(
      `${this.baseUrl}/aluno`,
      dto,
      { responseType: 'text' } // Assumindo uma resposta de "OK"
    );
  }

  /**
   * PUT /api/perfil/professor
   * Atualiza o perfil do professor logado
   */
  updateProfessor(dto: any): Observable<any> {
    return this.http.put(
      `${this.baseUrl}/professor`,
      dto,
      { responseType: 'text' }
    );
  }

  /**
   * DELETE /api/perfil
   * Desativa o perfil do usuário logado
   */
  deletePerfil(): Observable<any> {
    return this.http.delete(this.baseUrl, { responseType: 'text' });
  }
}
