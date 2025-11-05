// src/app/service/auth-service.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AuthService { // <-- ESTE É O NOME CORRETO DA CLASSE

  // Aponta para a "raiz" do servidor Java
  private baseUrl = 'http://localhost:8080';

  private authenticated = false;

  constructor(private http: HttpClient) { }

  login(user: any) {
    // O endpoint é exatamente o que o Swagger diz: /api/login
    const url = `${this.baseUrl}/api/login`;
    return this.http.post(url, user);
  }

  logout() {
    localStorage.removeItem('token');
    this.setAuthenticated(false);
  }

  isLoggedIn() {
    return !!localStorage.getItem('token');
  }

  setAuthenticated(value: boolean) {
    this.authenticated = value;
  }
}
