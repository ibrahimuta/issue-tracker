import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserDto } from './auth.service';
import { Page } from './project.service';

export interface CommentDto {
  id: number;
  issueId: number;
  author: UserDto;
  body: string;
  createdAt: string;
}

export interface ActivityLogDto {
  id: number;
  issueId: number;
  user: UserDto;
  action: string;
  fieldChanged: string;
  oldValue: string;
  newValue: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class CommentService {
  constructor(private http: HttpClient) {}

  getComments(issueId: number, page = 0, size = 50): Observable<Page<CommentDto>> {
    return this.http.get<Page<CommentDto>>(`/api/issues/${issueId}/comments?page=${page}&size=${size}`);
  }

  addComment(issueId: number, body: string): Observable<CommentDto> {
    return this.http.post<CommentDto>(`/api/issues/${issueId}/comments`, { body });
  }

  getActivityLog(issueId: number): Observable<ActivityLogDto[]> {
    return this.http.get<ActivityLogDto[]>(`/api/issues/${issueId}/activity`);
  }
}
