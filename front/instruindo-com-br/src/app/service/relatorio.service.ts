// src/app/service/relatorio.service.ts

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RelatorioService {

  private baseUrl = 'http://localhost:8080/api/relatorios/professor';

  constructor(private http: HttpClient) { }

  /**
   * (RF15) GET /api/relatorios/professor/agendamentos
   * Gera um relatório de agendamentos para o professor logado dentro de um período.
   * Params: { inicio: 'YYYY-MM-DD', fim: 'YYYY-MM-DD' }
   */
  getRelatorioAgendamentos(dataInicio: string, dataFim: string): Observable<any> {
    let params = new HttpParams()
      .set('inicio', dataInicio)
      .set('fim', dataFim);

    // O HttpInterceptor cuida do token
    return this.http.get(`${this.baseUrl}/agendamentos`, { params: params });
  }
}
