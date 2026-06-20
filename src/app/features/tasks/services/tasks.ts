import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TasksService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/lists`;

  createTask(listId: string, title: string) {
    return this.http.post(`${this.apiUrl}/${listId}/tasks`, { title });
  }

  toggleTask(listId: string, taskId: string, isCompleted: boolean) {
    return this.http.patch(`${this.apiUrl}/${listId}/tasks/${taskId}`, { isCompleted });
  }

  deleteTask(listId: string, taskId: string) {
    return this.http.delete(`${this.apiUrl}/${listId}/tasks/${taskId}`);
  }
}
