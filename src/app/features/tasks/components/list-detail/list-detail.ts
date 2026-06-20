import { Component, OnInit, inject, signal } from '@angular/core';
import {ActivatedRoute, RouterLink} from '@angular/router';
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
      error: () => toast.error('Не удалось загрузить список')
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
}
