import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  CompleteWorkflowTaskPayload,
  CreateSubstitutionPayload,
  WorkflowApplicationOption,
  WorkflowDecisionDto,
  WorkflowSubstitutionDto,
  WorkflowTaskDto,
  WorkflowUserOption
} from '../models/workflow.model';

@Injectable({ providedIn: 'root' })
export class WorkflowsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/workflows`;

  getMyTasks(applicationCode?: string): Observable<WorkflowTaskDto[]> {
    let params = new HttpParams();
    if (applicationCode) {
      params = params.set('applicationCode', applicationCode);
    }
    return this.http.get<WorkflowTaskDto[]>(`${this.baseUrl}/tasks/my-tasks`, { params });
  }

  completeTask(taskId: string, payload: CompleteWorkflowTaskPayload): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/tasks/${encodeURIComponent(taskId)}/complete`, payload);
  }

  getMyDecisions(): Observable<WorkflowDecisionDto[]> {
    return this.http.get<WorkflowDecisionDto[]>(`${this.baseUrl}/substitutions/my-decisions`);
  }

  getMySubstitutions(): Observable<WorkflowSubstitutionDto[]> {
    return this.http.get<WorkflowSubstitutionDto[]>(`${this.baseUrl}/substitutions/my`);
  }

  createSubstitution(payload: CreateSubstitutionPayload): Observable<WorkflowSubstitutionDto> {
    return this.http.post<WorkflowSubstitutionDto>(`${this.baseUrl}/substitutions`, payload);
  }

  cancelSubstitution(id: number, reason: string): Observable<WorkflowSubstitutionDto> {
    return this.http.patch<WorkflowSubstitutionDto>(`${this.baseUrl}/substitutions/${id}/cancel`, { reason });
  }

  getReceivedTasks(): Observable<unknown[]> {
    return this.http.get<unknown[]>(`${this.baseUrl}/substitutions/received-tasks`);
  }

  getActiveApplications(): Observable<WorkflowApplicationOption[]> {
    return this.http.get<WorkflowApplicationOption[]>(`${this.baseUrl}/catalogs/applications`);
  }

  searchActiveUsers(search?: string): Observable<WorkflowUserOption[]> {
    let params = new HttpParams();
    if (search && search.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<WorkflowUserOption[]>(`${this.baseUrl}/catalogs/users`, { params });
  }
}
