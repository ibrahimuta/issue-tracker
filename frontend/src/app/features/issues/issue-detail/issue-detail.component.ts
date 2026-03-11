import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IssueService, IssueDto } from '../../../core/services/issue.service';
import { CommentService, CommentDto, ActivityLogDto } from '../../../core/services/comment.service';
import { UserService } from '../../../core/services/user.service';
import { UserDto } from '../../../core/services/auth.service';
import { WebSocketService } from '../../../core/services/websocket.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-issue-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container">
      @if (issue) {
        <a routerLink="/issues" [queryParams]="{projectId: issue.projectId}" class="back-link">← Back to Issues</a>

        <div class="issue-header">
          @if (!editing) {
            <h2>{{ issue.title }}</h2>
            <div class="header-actions">
              <button class="btn-secondary" (click)="startEdit()">Edit</button>
              <button class="btn-danger" (click)="deleteIssue()">Delete</button>
            </div>
          } @else {
            <input [(ngModel)]="editForm.title" class="edit-title" />
          }
        </div>

        <div class="meta-row">
          <span class="status-badge" [class]="issue.status.toLowerCase()">{{ issue.status.replace('_', ' ') }}</span>
          <span class="priority" [class]="issue.priority.toLowerCase()">{{ issue.priority }}</span>
          <span class="project-name">{{ issue.projectName }}</span>
          @if (issue.assignee) {
            <span class="assignee">Assigned to: {{ issue.assignee.displayName }}</span>
          }
          @for (tag of issue.tags; track tag) {
            <span class="tag">{{ tag }}</span>
          }
        </div>

        @if (editing) {
          <div class="edit-form">
            <div class="edit-row">
              <label>Status</label>
              <select [(ngModel)]="editForm.status">
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
            <div class="edit-row">
              <label>Priority</label>
              <select [(ngModel)]="editForm.priority">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
            <div class="edit-row">
              <label>Assignee</label>
              <select [(ngModel)]="editForm.assigneeId">
                <option [ngValue]="null">Unassigned</option>
                @for (user of users; track user.id) {
                  <option [ngValue]="user.id">{{ user.displayName }}</option>
                }
              </select>
            </div>
            <div class="edit-row">
              <label>Tags (comma-separated)</label>
              <input [(ngModel)]="editTagsStr" />
            </div>
            <div class="edit-row">
              <label>Description</label>
              <textarea [(ngModel)]="editForm.description" rows="4"></textarea>
            </div>
            <div class="edit-actions">
              <button class="btn-primary" (click)="saveEdit()">Save</button>
              <button class="btn-secondary" (click)="editing = false">Cancel</button>
            </div>
          </div>
        } @else {
          <div class="description">
            <h3>Description</h3>
            <p>{{ issue.description || 'No description provided.' }}</p>
          </div>
        }

        <!-- Tabs -->
        <div class="tabs">
          <button [class.active]="activeTab === 'comments'" (click)="activeTab = 'comments'">Comments ({{ comments.length }})</button>
          <button [class.active]="activeTab === 'activity'" (click)="activeTab = 'activity'; loadActivity()">Activity Log</button>
        </div>

        @if (activeTab === 'comments') {
          <div class="comments-section">
            @for (comment of comments; track comment.id) {
              <div class="comment">
                <div class="comment-header">
                  <strong>{{ comment.author.displayName }}</strong>
                  <span class="comment-date">{{ comment.createdAt | date:'medium' }}</span>
                </div>
                <p>{{ comment.body }}</p>
              </div>
            }
            <div class="add-comment">
              <textarea [(ngModel)]="newComment" placeholder="Add a comment..." rows="3"></textarea>
              <button class="btn-primary" (click)="addComment()" [disabled]="!newComment.trim()">Comment</button>
            </div>
          </div>
        }

        @if (activeTab === 'activity') {
          <div class="activity-section">
            @for (log of activityLog; track log.id) {
              <div class="activity-entry">
                <span class="activity-user">{{ log.user.displayName }}</span>
                @if (log.action === 'CREATED') {
                  <span>created this issue</span>
                } @else if (log.action === 'COMMENTED') {
                  <span>added a comment</span>
                } @else {
                  <span>changed <strong>{{ log.fieldChanged }}</strong> from
                    <code>{{ log.oldValue || 'none' }}</code> to <code>{{ log.newValue }}</code></span>
                }
                <span class="activity-date">{{ log.createdAt | date:'medium' }}</span>
              </div>
            }
            @if (activityLog.length === 0) {
              <p class="empty">No activity yet.</p>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .container { max-width: 960px; margin: 0 auto; padding: 1.5rem; }
    .back-link { color: #1976d2; text-decoration: none; }
    .issue-header { display: flex; justify-content: space-between; align-items: center; margin: 1rem 0 0.5rem; }
    .issue-header h2 { margin: 0; }
    .header-actions { display: flex; gap: 0.5rem; }
    .btn-danger { padding: 0.5rem 1rem; background: #d32f2f; color: #fff; border: none; border-radius: 4px; cursor: pointer; }
    .edit-title { font-size: 1.4rem; flex: 1; padding: 0.4rem; border: 1px solid #ccc; border-radius: 4px; }
    .meta-row { display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap; margin-bottom: 1rem; }
    .status-badge { padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; }
    .open { background: #e3f2fd; color: #1565c0; }
    .in_progress { background: #fff3e0; color: #e65100; }
    .closed { background: #e8f5e9; color: #2e7d32; }
    .priority { font-size: 0.8rem; padding: 0.15rem 0.4rem; border-radius: 3px; }
    .low { color: #666; } .medium { color: #f57f17; } .high { color: #e65100; } .critical { color: #d32f2f; font-weight: 600; }
    .project-name { color: #666; font-size: 0.9rem; }
    .assignee { color: #666; font-size: 0.85rem; }
    .tag { background: #e8eaf6; color: #3f51b5; padding: 0.1rem 0.4rem; border-radius: 3px; font-size: 0.75rem; }
    .description { margin: 1.5rem 0; }
    .description h3 { margin: 0 0 0.5rem; }
    .edit-form { padding: 1rem; border: 1px solid #e0e0e0; border-radius: 8px; margin: 1rem 0; }
    .edit-row { margin-bottom: 0.75rem; }
    .edit-row label { display: block; font-weight: 500; margin-bottom: 0.25rem; }
    .edit-row input, .edit-row select, .edit-row textarea { width: 100%; padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
    .edit-actions { display: flex; gap: 0.5rem; }
    .tabs { display: flex; gap: 0; border-bottom: 2px solid #e0e0e0; margin: 1.5rem 0 1rem; }
    .tabs button { padding: 0.5rem 1rem; border: none; background: none; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -2px; }
    .tabs button.active { border-bottom-color: #1976d2; color: #1976d2; font-weight: 500; }
    .comment { padding: 0.75rem; border: 1px solid #eee; border-radius: 4px; margin-bottom: 0.5rem; }
    .comment-header { display: flex; justify-content: space-between; margin-bottom: 0.25rem; }
    .comment-date { color: #999; font-size: 0.8rem; }
    .comment p { margin: 0; }
    .add-comment { margin-top: 1rem; }
    .add-comment textarea { width: 100%; padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; margin-bottom: 0.5rem; }
    .activity-entry { padding: 0.5rem 0; border-bottom: 1px solid #f0f0f0; font-size: 0.9rem; }
    .activity-user { font-weight: 500; }
    .activity-date { color: #999; font-size: 0.8rem; margin-left: 0.5rem; }
    code { background: #f5f5f5; padding: 0.1rem 0.3rem; border-radius: 3px; }
    .empty { color: #999; text-align: center; }
    .btn-primary { padding: 0.5rem 1rem; background: #1976d2; color: #fff; border: none; border-radius: 4px; cursor: pointer; }
    .btn-primary:disabled { opacity: 0.5; }
    .btn-secondary { padding: 0.5rem 1rem; background: #eee; border: none; border-radius: 4px; cursor: pointer; }
  `]
})
export class IssueDetailComponent implements OnInit, OnDestroy {
  issue: IssueDto | null = null;
  comments: CommentDto[] = [];
  activityLog: ActivityLogDto[] = [];
  users: UserDto[] = [];
  editing = false;
  activeTab = 'comments';
  newComment = '';
  editTagsStr = '';
  editForm = { title: '', description: '', status: '', priority: '', assigneeId: null as number | null, projectId: 0 };

  private subs: Subscription[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private issueService: IssueService,
    private commentService: CommentService,
    private userService: UserService,
    private wsService: WebSocketService
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.userService.findAll().subscribe(users => this.users = users);
    this.loadIssue(id);
    this.loadComments(id);

    this.wsService.connect();
    this.subs.push(
      this.wsService.watch<IssueDto>(`/topic/issues/${id}`).subscribe(issue => {
        this.issue = issue;
      }),
      this.wsService.watch<CommentDto>(`/topic/issues/${id}/comments`).subscribe(() => {
        this.loadComments(id);
      })
    );
  }

  ngOnDestroy() {
    this.subs.forEach(s => s.unsubscribe());
  }

  loadIssue(id: number) {
    this.issueService.findById(id).subscribe(issue => this.issue = issue);
  }

  loadComments(id: number) {
    this.commentService.getComments(id).subscribe(res => this.comments = res.content);
  }

  loadActivity() {
    if (!this.issue) return;
    this.commentService.getActivityLog(this.issue.id).subscribe(log => this.activityLog = log);
  }

  startEdit() {
    if (!this.issue) return;
    this.editing = true;
    this.editForm = {
      title: this.issue.title,
      description: this.issue.description || '',
      status: this.issue.status,
      priority: this.issue.priority,
      assigneeId: this.issue.assignee?.id ?? null,
      projectId: this.issue.projectId
    };
    this.editTagsStr = this.issue.tags?.join(', ') || '';
  }

  saveEdit() {
    if (!this.issue) return;
    const tags = this.editTagsStr.split(',').map(t => t.trim()).filter(t => t);
    this.issueService.update(this.issue.id, { ...this.editForm, tags }).subscribe({
      next: (updated) => {
        this.issue = updated;
        this.editing = false;
      }
    });
  }

  addComment() {
    if (!this.issue || !this.newComment.trim()) return;
    this.commentService.addComment(this.issue.id, this.newComment.trim()).subscribe({
      next: (comment) => {
        this.comments.push(comment);
        this.newComment = '';
      }
    });
  }

  deleteIssue() {
    if (!this.issue) return;
    if (!confirm(`Delete issue "${this.issue.title}"?`)) return;
    const projectId = this.issue.projectId;
    this.issueService.delete(this.issue.id).subscribe(() => {
      this.router.navigate(['/issues'], { queryParams: { projectId } });
    });
  }
}
