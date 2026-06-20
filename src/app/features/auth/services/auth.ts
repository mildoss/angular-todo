import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;

  isAuthenticated = signal<boolean>(false);

  constructor(private http: HttpClient) {}

  register(dto: any) {
    return this.http.post(`${this.apiUrl}/register`, dto).pipe(
      tap(() => this.isAuthenticated.set(true))
    );
  }

  login(dto: any) {
    return this.http.post(`${this.apiUrl}/login`, dto).pipe(
      tap(() => this.isAuthenticated.set(true))
    );
  }

  logout() {
    return this.http.post(`${this.apiUrl}/logout`, {});
  }
}
