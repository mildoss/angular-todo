export interface Task {
  id: string;
  title: string;
  isCompleted: boolean;
  listId: string;
  createdAt: string;
  updatedAt: string;
}

export interface List {
  id: string;
  title: string;
  userId: string;
  isPublic: boolean;
  isShared: boolean;
  tasks?: Task[];
  createdAt: string;
  updatedAt: string;
  isOwner?: boolean;
}
