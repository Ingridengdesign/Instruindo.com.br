// src/app/service/agenda.service.ts

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AgendaService {

  // O seu HttpInterceptor já protege todos os endpoints que começam com '/api'
  private baseUrl = 'http://localhost:8080/api/agenda/professor';

  constructor(private http: HttpClient) { }

  // --- DISPONIBILIDADE (RF14) ---

  /**
   * GET /api/agenda/professor/disponibilidade
   * Busca a disponibilidade recorrente do professor logado
   */
  getDisponibilidade(): Observable<any> {
    // O Interceptor adiciona o token
    return this.http.get(`${this.baseUrl}/disponibilidade`);
  }

  /**
   * PUT /api/agenda/professor/disponibilidade
   * Atualiza a disponibilidade recorrente do professor
   * (Assumindo que o body é um DTO ou uma Lista de Disponibilidade)
   */
  atualizarDisponibilidade(disponibilidade: any): Observable<any> {
    // Usamos 'responseType: text' por segurança, 
    // caso o backend responda apenas "OK"
    return this.http.put(
      `${this.baseUrl}/disponibilidade`,
      disponibilidade,
      { responseType: 'text' }
    );
  }

  // --- BLOQUEIOS (RF14) ---

  /**
   * GET /api/agenda/professor/bloqueios
   * Busca os bloqueios de horário futuros do professor logado
   */
  getBloqueios(): Observable<any> {
    return this.http.get(`${this.baseUrl}/bloqueios`);
  }

  /**
   * POST /api/agenda/professor/bloqueios
   * Professor cria um novo bloqueio de horário
   * (Assumindo um DTO de Bloqueio no body)
   */
  criarBloqueio(bloqueio: any): Observable<any> {
    return this.http.post(
      `${this.baseUrl}/bloqueios`,
      bloqueio,
      { responseType: 'text' }
    );
  }

  /**
   * DELETE /api/agenda/professor/bloqueios/{id}
   * Professor apaga um bloqueio de horário
   */
  apagarBloqueio(id: number): Observable<any> {
    return this.http.delete(
      `${this.baseUrl}/bloqueios/${id}`,
      { responseType: 'text' }
    );
  }

  // --- AULAS (RF14) ---

  /**
   * GET /api/agenda/professor/aulas
   * Busca as aulas agendadas (confirmadas) do professor logado
   */
  getAulasConfirmadas(): Observable<any> {
    return this.http.get(`${this.baseUrl}/aulas`);
  }

}