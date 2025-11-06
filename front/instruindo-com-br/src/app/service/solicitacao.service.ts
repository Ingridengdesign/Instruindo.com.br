import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SolicitacaoService {

  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) { }


  criarSolicitacao(dadosSolicitacao: any): Observable<any> {

    const url = `${this.baseUrl}/solicitacoes`;

    return this.http.post(url, dadosSolicitacao, { responseType: 'text' });
  }


}
