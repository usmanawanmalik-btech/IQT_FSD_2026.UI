import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';

import { of } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { TaskService } from './services/task.service';
import { UiStateService } from './services/ui-state.service';

describe('AppComponent Integration Specs', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let mockTaskService: jasmine.SpyObj<TaskService>;

  beforeEach(async () => {
    mockTaskService = jasmine.createSpyObj('TaskService', [
      'getTasks',
      'addTask',
      'deleteTask',
    ]);

    // Default fallback return values to satisfy component hooks
    mockTaskService.getTasks.and.returnValue(of({ tasks: [], totalCount: 0 }));

    await TestBed.configureTestingModule({
      imports: [AppComponent, FormsModule],
      providers: [
        { provide: TaskService, useValue: mockTaskService },
        UiStateService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // Triggers component lifecycle hooks like ngOnInit
  });

  it('should construct component cleanly and load starting parameters', () => {
    expect(component).toBeTruthy();
    expect(mockTaskService.getTasks).toHaveBeenCalled();
  });

  it('should prevent invalid empty submissions from sending data over the network', () => {
    component.taskTitle = '   '; // Input is empty spaces only
    component.onSubmit();
    expect(mockTaskService.addTask).not.toHaveBeenCalled();
  });

  it('should block page indices outside valid lower bounds', () => {
    component.currentPage.set(1);
    component.goToPage(0); // Attempting to go below page 1
    expect(component.currentPage()).toBe(1); // Should stay on page 1
  });
});
