import { Component, OnInit, inject, signal } from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ListsService } from '../../../lists/services/lists';
import { TasksService } from '../../services/tasks';
import { List } from '../../../../shared/interfaces';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-list-detail',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './list-detail.html',
  styleUrl: './list-detail.css'
})
export class ListDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private listsService = inject(ListsService);
  private tasksService = inject(TasksService);

  list = signal<List | null>(null);
  newTaskTitle = '';
  listId = '';

  ngOnInit() {
    this.listId = this.route.snapshot.paramMap.get('id') || '';
    if (this.listId) {
      this.loadList();
    }
  }

  loadList() {
    this.listsService.getListById(this.listId).subscribe({
      next: (data) => this.list.set(data),
      error: () => {
        toast.error('Нет доступа к списку или он удален');
        void this.router.navigate(['/lists']);
      }
    });
  }

  addTask() {
    if (!this.newTaskTitle.trim()) return;

    this.tasksService.createTask(this.listId, this.newTaskTitle).subscribe({
      next: () => {
        this.newTaskTitle = '';
        this.loadList();
        toast.success('Задача добавлена');
      },
      error: () => toast.error('Ошибка при добавлении задачи')
    });
  }

  toggleTask(taskId: string, currentStatus: boolean) {
    this.tasksService.toggleTask(this.listId, taskId, !currentStatus).subscribe({
      next: () => this.loadList(),
      error: () => toast.error('Ошибка при обновлении задачи')
    });
  }

  deleteTask(taskId: string) {
    this.tasksService.deleteTask(this.listId, taskId).subscribe({
      next: () => {
        this.loadList();
        toast.success('Задача удалена');
      },
      error: () => toast.error('Ошибка при удалении задачи')
    });
  }

  togglePublicAccess(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    const currentList = this.list();
    if (!currentList) return;

    this.listsService.togglePublic(currentList.id, isChecked).subscribe({
      next: () => {
        this.list.update(l => l ? { ...l, isPublic: isChecked } : null);
        toast.success(isChecked ? 'Список стал публичным' : 'Список скрыт');
      },
      error: () => {
        (event.target as HTMLInputElement).checked = !isChecked;
        toast.error('Ошибка при обновлении');
      }
    });
  }
}
