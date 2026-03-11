import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserDto } from './auth.service';

export interface ProjectDto {
  id: number;
  name: string;
  owner: UserDto;
  createdAt: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly apiUrl = '/api/projects';

  constructor(private http: HttpClient) {}

  findAll(page = 0, size = 20): Observable<Page<ProjectDto>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<Page<ProjectDto>>(this.apiUrl, { params });
  }

  findById(id: number): Observable<ProjectDto> {
    return this.http.get<ProjectDto>(`${this.apiUrl}/${id}`);
  }

  create(name: string): Observable<ProjectDto> {
    return this.http.post<ProjectDto>(this.apiUrl, { name });
  }

  update(id: number, name: string): Observable<ProjectDto> {
    return this.http.put<ProjectDto>(`${this.apiUrl}/${id}`, { name });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
