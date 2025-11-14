import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class PerfilService {

  private baseUrl = 'http://localhost:8080/api/perfil';

  private perfilSubject = new BehaviorSubject<any>(null);
  public perfil$ = this.perfilSubject.asObservable();

  constructor(private http: HttpClient) { }

  /**
   * (GET) Busca o perfil e avisa os "ouvintes"
   */
  getPerfil(): Observable<any> {
    return this.http.get(this.baseUrl).pipe(
      tap(perfil => {
        this.perfilSubject.next(perfil);
      })
    );
  }

  /**
   * (POST) Faz o upload da foto
   */
  uploadFoto(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    const url = `${this.baseUrl}/upload-foto`;

    // *** A CORREÇÃO (FOTO) ***
    // Avisa ao Angular para esperar uma resposta em 'text'
    return this.http.post(url, formData, { responseType: 'text' });
  }

  /**
   * (PUT) Atualiza o Aluno
   */
  updateAluno(payload: any): Observable<any> {
    // *** A CORREÇÃO (UPDATE) ***
    return this.http.put(`${this.baseUrl}/aluno`, payload, { responseType: 'text' });
  }

  /**
   * (PUT) Atualiza o Professor
   */
  updateProfessor(payload: any): Observable<any> {
    // *** A CORREÇÃO (UPDATE) ***
    return this.http.put(`${this.baseUrl}/professor`, payload, { responseType: 'text' });
  }

  removerFoto(): Observable<any> {
    const url = `${this.baseUrl}/foto`;

    // Espera uma resposta em 'text' (ex: "Foto removida")
    return this.http.delete(url, { responseType: 'text' });
  }

  desativarPerfil(): Observable<any> {
    // A URL é a 'baseUrl' (http://localhost:8080/api/perfil)

    // Assumindo que o backend responderá com texto (ex: "Perfil desativado")
    return this.http.delete(this.baseUrl, { responseType: 'text' });
  }
}
