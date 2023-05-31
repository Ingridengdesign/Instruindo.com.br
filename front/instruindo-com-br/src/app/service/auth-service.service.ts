import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = 'http://localhost:3000';
  private authenticated = false;

  constructor(private http: HttpClient) { }

  login(user:any) {
    const url = `${this.baseUrl}/user/login`;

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
    this.authenticated = value; // Definir o estado de autenticação
  }


}
