import {
  Component,
  OnInit,
  signal,
  computed,
  inject,
  effect,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { TaskService } from './services/task.service';
import { UiStateService } from './services/ui-state.service';
import { UserTaskSearchCriteriaVM, UserTaskVM } from './models/task.model';
import {
  WeatherData,
  GitHubRepo,
  NewsArticle,
} from './models/dashboard.models';

type TabType = 'task' | 'weather' | 'github' | 'newsfeed';
type FilterType = 'all' | 'active' | 'completed';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  private fb = inject(FormBuilder);
  private taskService = inject(TaskService);
  uiState = inject(UiStateService);

  // Reactive Forms Configurations
  taskForm!: FormGroup;
  configForm!: FormGroup;

  // Navigation Links & Global View Trackers using Signals
  activeTab = signal<TabType>('task');
  currentFilter = signal<FilterType>('all');
  searchQuery = signal<string>('');

  // Data State Signals Stores
  tasks = signal<UserTaskVM[]>([]);
  weatherState = signal<WeatherData | null>(null);
  repoState = signal<GitHubRepo[]>([]);
  newsState = signal<NewsArticle[]>([]);

  // Targets Synchronization Parameters
  activeCity = signal<string>('Lahore');
  activeOrg = signal<string>('angular');
  activeTopic = signal<string>('technology');

  // Pagination State Parameters
  currentPage = signal<number>(1);
  pageSize = signal<number>(6);
  totalTasksCount = signal<number>(0);

  // Operational Reference Context Tracking Identifiers
  editingTaskId = signal<number | null>(null);

  // Derived Calculus Expressions
  totalPages = computed(
    () => Math.ceil(this.totalTasksCount() / this.pageSize()) || 1,
  );

  searchOption: UserTaskSearchCriteriaVM = new UserTaskSearchCriteriaVM();

  constructor() {
    this.initForms();

    // Modern Asynchronous Reactive Pipelines: Fires cleanly on respective parameter state mutations
    effect(() => {
      if (this.activeTab() === 'task') {
        this.loadTasks(
          this.currentPage(),
          this.pageSize(),
          this.currentFilter(),
          this.searchQuery(),
        );
      }
    });

    effect(() => {
      if (this.activeTab() === 'weather')
        this.fetchWeatherData(this.activeCity());
    });

    effect(() => {
      if (this.activeTab() === 'github') this.fetchGitHubData(this.activeOrg());
    });

    effect(() => {
      if (this.activeTab() === 'newsfeed')
        this.fetchNewsData(this.activeTopic());
    });
  }

  ngOnInit(): void {}

  private initForms(): void {
    this.taskForm = this.fb.group({
      title: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(50),
        ],
      ],
      description: ['', [Validators.maxLength(200)]],
      clientId: [null],
      isAdded: [true],
      isModified: [false],
      isDeleted: [false],
    });

    this.configForm = this.fb.group({
      city: [this.activeCity(), [Validators.required]],
      org: [this.activeOrg(), [Validators.required]],
      topic: [this.activeTopic(), [Validators.required]],
    });
  }

  switchTab(tab: TabType): void {
    this.activeTab.set(tab);
    this.currentPage.set(1);
  }

  applyConfigChanges(): void {
    if (this.configForm.invalid) return;
    const values = this.configForm.value;
    this.activeCity.set(values.city);
    this.activeOrg.set(values.org);
    this.activeTopic.set(values.topic);
  }

  loadTasks(page: number, limit: number, filter: string, search: string): void {
    this.searchOption.currentPage = page;
    this.searchOption.pageSize = limit;
    this.searchOption.wildCard = search.trim();
    this.searchOption.statusFilter = filter;

    this.uiState.showLoader();
    this.taskService.getList(this.searchOption).subscribe({
      next: (result) => {
        this.tasks.set(result.data?.items ?? []);
        this.totalTasksCount.set(result.data?.totalCount ?? 0);
        this.uiState.hideLoader();
      },
      error: () => this.uiState.hideLoader(),
    });
  }

  onSubmit(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const formValues = this.taskForm.value;
    const currentEditId = this.editingTaskId();

    if (currentEditId !== null) {
      const existingTask = this.tasks().find((t) => t.taskId === currentEditId);
      if (!existingTask) return;

      const updatedData: UserTaskVM = {
        ...existingTask,
        title: formValues.title,
        description: formValues.description,
        isAdded: false,
        isModified: true,
      };

      this.taskService.updateTask(currentEditId, updatedData).subscribe({
        next: () => {
          this.resetForm();
          this.loadTasks(
            this.currentPage(),
            this.pageSize(),
            this.currentFilter(),
            this.searchQuery(),
          );
        },
      });
    } else {
      const newTask: Omit<UserTaskVM, 'taskId'> = {
        title: formValues.title,
        description: formValues.description,
        completed: false,
        isAdded: true,
        isModified: false,
      };

      this.taskService.addTask(newTask).subscribe({
        next: () => {
          this.resetForm();
          this.currentPage.set(1);
          this.loadTasks(
            this.currentPage(),
            this.pageSize(),
            this.currentFilter(),
            this.searchQuery(),
          );
        },
      });
    }
  }

  editTask(task: UserTaskVM): void {
    this.editingTaskId.set(task.taskId ?? 0);
    this.taskForm.patchValue({
      title: task.title,
      description: task.description,
    });
  }

  deleteTask(id: number): void {
    this.taskService.deleteTask(id).subscribe({
      next: () => {
        if (this.tasks().length === 1 && this.currentPage() > 1) {
          this.currentPage.update((p) => p - 1);
        } else {
          this.loadTasks(
            this.currentPage(),
            this.pageSize(),
            this.currentFilter(),
            this.searchQuery(),
          );
        }
        if (this.editingTaskId() === id) this.resetForm();
      },
    });
  }

  toggleComplete(task: UserTaskVM): void {
    const updatedData: UserTaskVM = {
      ...task,
      completed: !task.completed,
      isAdded: false,
      isModified: true,
    };
    this.taskService.updateTask(task.taskId ?? 0, updatedData).subscribe({
      next: () =>
        this.loadTasks(
          this.currentPage(),
          this.pageSize(),
          this.currentFilter(),
          this.searchQuery(),
        ),
    });
  }

  private fetchWeatherData(city: string): void {
    /*
    this.taskService.getWeather(city).subscribe({
      next: (data) => this.weatherState.set(data),
      error: () => this.weatherState.set(null),
    });
    */
  }

  private fetchGitHubData(org: string): void {
    /*
    this.taskService.getGitHubRepos(org).subscribe({
      next: (data) => this.repoState.set(data),
      error: () => this.repoState.set([]),
    });
    */
  }

  private fetchNewsData(topic: string): void {
    /*
    this.taskService.getNewsFeed(topic).subscribe({
      next: (data) => this.newsState.set(data),
      error: () => this.newsState.set([]),
    });
    */
  }

  removeRepoCard(id: number): void {
    this.repoState.update((list) => list.filter((r) => r.id !== id));
  }

  onSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
    this.currentPage.set(1);
  }

  changeFilter(filter: FilterType): void {
    this.currentFilter.set(filter);
    this.currentPage.set(1);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  resetForm(): void {
    this.taskForm.reset({
      title: '',
      description: '',
      clientId: null,
      isAdded: true,
      isModified: false,
      isDeleted: false,
    });
    this.editingTaskId.set(null);
  }
}
