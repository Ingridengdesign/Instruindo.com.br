// src/app/service/professor.service.ts

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProfessorService {

  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) { }


  buscarProfessores(filtros: any): Observable<any> {

    let params = new HttpParams();

    if (filtros.idCategoria) {
      params = params.append('idCategoria', filtros.idCategoria);
    }
    if (filtros.precoMax) {
      params = params.append('precoMax', filtros.precoMax);
    }
    if (filtros.notaMin) {
      params = params.append('notaMin', filtros.notaMin);
    }

    const url = `${this.baseUrl}/professores/buscar`;

    return this.http.get(url, { params: params });
  }


  getProfessorById(id: number): Observable<any> {
    const url = `${this.baseUrl}/professores/${id}`;
    return this.http.get(url);
  }

  getAgendaPublica(id: number, data: string): Observable<any> {

    // CORREÇÃO 1: O backend agora espera um parâmetro chamado 'data'
    let params = new HttpParams()
      .set('data', data); // (Antes era 'inicio' e 'fim')

    // CORREÇÃO 2: O endpoint agora é '/horarios-disponiveis'
    const url = `${this.baseUrl}/professores/${id}/horarios-disponiveis`;

    // A resposta já é a List<String> (ex: ["09:00", "10:00"])
    return this.http.get(url, { params: params });
  }

  getDiasDisponiveis(id: number, mes: number, ano: number): Observable<string[]> {

    // Monta os query parameters (ano=...&mes=...)
    let params = new HttpParams()
      .set('ano', ano.toString())
      .set('mes', mes.toString());

    // O endpoint que você criou (baseado no seu baseUrl)
    const url = `${this.baseUrl}/professores/${id}/dias-disponiveis`;

    // A resposta já é um array de strings: ["2025-11-05", "2025-11-10"]
    // Usamos <string[]> para tipar a resposta
    return this.http.get<string[]>(url, { params: params });
  }

}
