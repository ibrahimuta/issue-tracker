import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserDto } from './auth.service';
import { Page } from './project.service';

export interface IssueDto {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  projectId: number;
  projectName: string;
  assignee: UserDto | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface IssueFilters {
  projectId?: number;
  status?: string;
  priority?: string;
  assigneeId?: number;
  tag?: string;
  search?: string;
  page?: number;
  size?: number;
  sort?: string;
}

@Injectable({ providedIn: 'root' })
export class IssueService {
  private readonly apiUrl = '/api/issues';

  constructor(private http: HttpClient) {}

  findAll(filters: IssueFilters = {}): Observable<Page<IssueDto>> {
    let params = new HttpParams();
    if (filters.projectId) params = params.set('projectId', filters.projectId);
    if (filters.status) params = params.set('status', filters.status);
    if (filters.priority) params = params.set('priority', filters.priority);
    if (filters.assigneeId) params = params.set('assigneeId', filters.assigneeId);
    if (filters.tag) params = params.set('tag', filters.tag);
    if (filters.search) params = params.set('search', filters.search);
    params = params.set('page', filters.page ?? 0);
    params = params.set('size', filters.size ?? 20);
    if (filters.sort) params = params.set('sort', filters.sort);
    return this.http.get<Page<IssueDto>>(this.apiUrl, { params });
  }

  findById(id: number): Observable<IssueDto> {
    return this.http.get<IssueDto>(`${this.apiUrl}/${id}`);
  }

  create(issue: any): Observable<IssueDto> {
    return this.http.post<IssueDto>(this.apiUrl, issue);
  }

  update(id: number, issue: any): Observable<IssueDto> {
    return this.http.put<IssueDto>(`${this.apiUrl}/${id}`, issue);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
