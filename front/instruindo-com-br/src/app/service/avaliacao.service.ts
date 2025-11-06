// src/app/service/avaliacao.service.ts

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AvaliacaoService {

  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) { }

  /**
   * (RF11) Aluno avalia Professor
   * POST /api/aulas/{idAula}/avaliacoes
   * DTO: { "nota": 4.5, "comentario": "..." }
   */
  avaliarAulaAluno(idAula: number, avaliacao: any): Observable<any> {
    const url = `${this.baseUrl}/aulas/${idAula}/avaliacoes`;

    // O Interceptor anexa o token do Aluno
    // Usamos 'responseType: text' por segurança (caso o backend responda "OK")
    return this.http.post(url, avaliacao, { responseType: 'text' });
  }

  /**
   * (RF12) Professor avalia Aluno
   * POST /api/aulas/{idAula}/avaliacoes/professor
   * DTO: { "nota": 4.5, "comentario": "..." }
   */
  avaliarAulaProfessor(idAula: number, avaliacao: any): Observable<any> {
    const url = `${this.baseUrl}/aulas/${idAula}/avaliacoes/professor`;

    // O Interceptor anexa o token do Professor
    return this.http.post(url, avaliacao, { responseType: 'text' });
  }
}
