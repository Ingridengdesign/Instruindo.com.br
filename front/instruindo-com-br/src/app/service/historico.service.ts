// src/app/service/historico.service.ts

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HistoricoService {

  // Usamos a raiz da API, pois os endpoints são diferentes
  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) { }

  /**
   * GET /api/historico/professor
   * Busca o histórico de aulas do professor logado
   */
  getHistoricoProfessor(): Observable<any> {
    // O seu HttpInterceptor vai (corretamente) adicionar o token
    return this.http.get(`${this.baseUrl}/historico/professor`);
  }

  /**
   * GET /api/historico/aluno
   * Busca o histórico de aulas do aluno logado
   */
  getHistoricoAluno(): Observable<any> {
    // O seu HttpInterceptor vai (corretamente) adicionar o token
    return this.http.get(`${this.baseUrl}/historico/aluno`);
  }
}
