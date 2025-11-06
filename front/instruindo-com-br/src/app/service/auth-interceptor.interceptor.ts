import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptorInterceptor implements HttpInterceptor {

  constructor() { }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {

    const token = localStorage.getItem('token');

    if (!request.url.includes('/public/')) {

      // Se NÃO for pública, procuramos o token
      const token = localStorage.getItem('token');

      if (token) {
        // E anexamo-lo (a nossa lógica antiga)
        const clonedRequest = request.clone({
          headers: request.headers.set('Authorization', `Bearer ${token}`)
        });
        return next.handle(clonedRequest);
      }

    }

    return next.handle(request);
  }
}
