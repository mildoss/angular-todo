import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { HttpClient, HttpContext } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { map, catchError, of } from 'rxjs';
import { BYPASS_AUTH_ERROR } from '../interceptors/error-interceptor';

export const guestGuard: CanActivateFn = () => {
  const router = inject(Router);
  const http = inject(HttpClient);

  return http.get(`${environment.apiUrl}/lists`, {
    context: new HttpContext().set(BYPASS_AUTH_ERROR, true)
  }).pipe(
    map(() => {
      void router.navigate(['/lists']);
      return false;
    }),
    catchError(() => {
      return of(true);
    })
  );
};
