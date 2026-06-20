import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { List } from '../../../shared/interfaces';

@Injectable({
  providedIn: 'root'
})
export class ListsService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/lists`;

  getLists() {
    return this.http.get<List[]>(this.apiUrl);
  }

  createList(title: string) {
    return this.http.post<List>(this.apiUrl, { title });
  }

  deleteList(id: string) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  getListById(id: string) {
    return this.http.get<List>(`${this.apiUrl}/${id}`);
  }

  togglePublic(id: string, isPublic: boolean) {
    return this.http.patch(`${this.apiUrl}/${id}`, { isPublic });
  }

  toggleShared(id: string, isShared: boolean) {
    return this.http.patch(`${this.apiUrl}/${id}`, { isShared });
  }
}
