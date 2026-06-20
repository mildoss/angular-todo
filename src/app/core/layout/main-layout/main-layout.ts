import { Component, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../features/auth/services/auth';
import {toast} from 'ngx-sonner';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './main-layout.html',
  styleUrls: ['./main-layout.css']
})
export class MainLayoutComponent {
  private router = inject(Router);
  private auth = inject(AuthService);

  logout() {
    this.auth.logout().subscribe({
      next: () => {
        void this.router.navigate(['/login']);
      },
      error: (err) => {
        toast.error('Ошибка при выходе', err);
        void this.router.navigate(['/login']);
      }
    });
  }
}
