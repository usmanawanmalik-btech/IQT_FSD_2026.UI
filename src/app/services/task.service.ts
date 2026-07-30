import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  UserTaskPageList,
  UserTaskSearchCriteriaVM,
  UserTaskVM,
} from '../models/task.model';
import { ApiResponse } from '../models/base.models';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5004/api/UserTask'; // Replace with backend engine endpoint

  getList(
    searchOption?: UserTaskSearchCriteriaVM,
  ): Observable<ApiResponse<UserTaskPageList>> {
    let url: string = `${this.apiUrl}/getList`;
    debugger;
    return this.http
      .post<ApiResponse<UserTaskPageList>>(url, searchOption)
      .pipe(
        map((response: ApiResponse<UserTaskPageList>) => {
          return response;
        }),
      );
  }

  addTask(
    task: Omit<UserTaskVM, 'taskId'>,
  ): Observable<ApiResponse<UserTaskVM>> {
    let url: string = `${this.apiUrl}/save`;
    return this.http.post<ApiResponse<UserTaskVM>>(url, task).pipe(
      map((response: ApiResponse<UserTaskVM>) => {
        return response;
      }),
    );
  }

  updateTask(
    id: number,
    task: UserTaskVM,
  ): Observable<ApiResponse<UserTaskVM>> {
    let url: string = `${this.apiUrl}/save`;
    return this.http.post<ApiResponse<UserTaskVM>>(url, task).pipe(
      map((response: ApiResponse<UserTaskVM>) => {
        return response;
      }),
    );
  }

  deleteTask(id: number): Observable<ApiResponse<boolean>> {
    let url: string = `${this.apiUrl}/id/${id}/delete`;
    return this.http.delete<ApiResponse<boolean>>(url).pipe(
      map((response: ApiResponse<boolean>) => {
        return response;
      }),
    );
  }
}
