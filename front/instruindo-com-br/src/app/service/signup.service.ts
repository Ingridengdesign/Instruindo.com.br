import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SignupService {

  private baseUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) { }



  enviarDados(formDados: any) {
    const url = `${this.baseUrl}/signup/`;
    return this.http.post(url, formDados);
  }
}
