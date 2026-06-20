import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ListsService } from '../../services/lists';
import { List } from '../../../../shared/interfaces';
import { Router } from '@angular/router';
import {toast} from 'ngx-sonner';

@Component({
  selector: 'app-lists-dashboard',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './lists-dashboard.html',
  styleUrls: ['./lists-dashboard.css']
})
export class ListsDashboardComponent implements OnInit {
  private listsService = inject(ListsService);
  private router = inject(Router);

  lists = signal<List[]>([]);
  newListTitle = '';

  ngOnInit() {
    this.loadLists();
  }

  loadLists() {
    this.listsService.getLists().subscribe({
      next: (data) => this.lists.set(data),
      error: (err) => toast.error(`Ошибка загрузка списков: ${err}`)
    });
  }

  createList() {
    if (!this.newListTitle.trim()) return;

    this.listsService.createList(this.newListTitle).subscribe({
      next: () => {
        this.newListTitle = '';
        this.loadLists();
      }
    });
  }

  deleteList(id: string) {
    this.listsService.deleteList(id).subscribe({
      next: () => this.loadLists()
    });
  }

  openList(id: string) {
    this.router.navigate(['/lists', id]);
  }
}
