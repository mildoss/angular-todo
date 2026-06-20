import {Component, OnInit, inject, signal, OnDestroy} from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ListsService } from '../../../lists/services/lists';
import { TasksService } from '../../services/tasks';
import {List, Task} from '../../../../shared/interfaces';
import { toast } from 'ngx-sonner';
import {io, Socket} from 'socket.io-client';
import {environment} from '../../../../../environments/environment';

@Component({
  selector: 'app-list-detail',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './list-detail.html',
  styleUrl: './list-detail.css'
})
export class ListDetailComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private listsService = inject(ListsService);
  private tasksService = inject(TasksService);

  list = signal<List | null>(null);
  newTaskTitle = '';
  listId = '';

  private socket!: Socket;

  ngOnInit() {
    this.listId = this.route.snapshot.paramMap.get('id') || '';
    if (this.listId) {
      this.loadList();
    }
  }

  ngOnDestroy() {
    if (this.socket) {
      this.socket.emit('leaveList', this.listId);
      this.socket.disconnect();
    }
  }

  setupSockets() {
    this.socket = io(environment.apiUrl, {
      withCredentials: true
    });

    this.socket.emit('joinList', this.listId);

    this.socket.on('taskCreated', (newTask: Task) => {
      this.list.update(currentList => {
        if (!currentList) return null;

        const exists = currentList.tasks?.some(t => t.id === newTask.id);
        if (exists) return currentList;

        return { ...currentList, tasks: [...(currentList.tasks || []), newTask] };
      });
    });

    this.socket.on('taskUpdated', (updatedTask: Task) => {
      this.list.update(currentList => {
        if (!currentList) return null;
        return {
          ...currentList,
          tasks: currentList.tasks?.map(t => t.id === updatedTask.id ? updatedTask : t)
        };
      });
    });

    this.socket.on('taskDeleted', (taskId: string) => {
      this.list.update(currentList => {
        if (!currentList) return null;
        return {
          ...currentList,
          tasks: currentList.tasks?.filter(t => t.id !== taskId)
        };
      });
    });
  }

  loadList() {
    this.listsService.getListById(this.listId).subscribe({
      next: (data) => {
        this.list.set(data);

        if ((data.isOwner || data.isShared) && !this.socket) {
          this.setupSockets();
        }
      },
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

  toggleSharedAccess(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    const currentList = this.list();
    if (!currentList) return;

    this.listsService.toggleShared(currentList.id, isChecked).subscribe({
      next: () => {
        this.list.update(l => l ? { ...l, isShared: isChecked } : null);
        toast.success(isChecked ? 'Режим совместной работы включен' : 'Совместный доступ отключен');
      },
      error: () => {
        (event.target as HTMLInputElement).checked = !isChecked;
        toast.error('Ошибка при обновлении доступа');
      }
    });
  }
}
