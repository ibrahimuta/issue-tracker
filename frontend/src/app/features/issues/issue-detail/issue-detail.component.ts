import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IssueService, IssueDto } from '../../../core/services/issue.service';
import { CommentService, CommentDto, ActivityLogDto } from '../../../core/services/comment.service';
import { UserService } from '../../../core/services/user.service';
import { UserDto } from '../../../core/services/auth.service';
import { WebSocketService } from '../../../core/services/websocket.service';
import { ToastService } from '../../../core/services/toast.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-issue-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container page-animate">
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
          <span class="priority-pill" [class]="'priority-' + issue.priority.toLowerCase()">{{ issue.priority }}</span>
          <span class="meta-label">{{ issue.projectName }}</span>
          @if (issue.assignee) {
            <span class="meta-label">Assigned to: {{ issue.assignee.displayName }}</span>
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
          <div class="description-card">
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
                <div class="avatar">{{ comment.author.displayName.charAt(0).toUpperCase() }}</div>
                <div class="comment-body">
                  <div class="comment-header">
                    <strong>{{ comment.author.displayName }}</strong>
                    <span class="comment-date">{{ comment.createdAt | date:'medium' }}</span>
                  </div>
                  <p>{{ comment.body }}</p>
                </div>
              </div>
            }
            <div class="add-comment">
              <textarea [(ngModel)]="newComment" placeholder="Add a comment..." rows="3"></textarea>
              <button class="btn-primary" (click)="addComment()" [disabled]="!newComment.trim()">Comment</button>
            </div>
          </div>
        }

        @if (activeTab === 'activity') {
          <div class="timeline">
            @for (log of activityLog; track log.id) {
              <div class="timeline-item">
                <div class="timeline-dot" [class]="log.action === 'CREATED' ? 'dot-created' : log.action === 'COMMENTED' ? 'dot-comment' : 'dot-change'"></div>
                <div class="timeline-content">
                  <div class="timeline-header">
                    <strong>{{ log.user.displayName }}</strong>
                    <span class="timeline-date">{{ log.createdAt | date:'medium' }}</span>
                  </div>
                  <div class="timeline-body">
                    @if (log.action === 'CREATED') {
                      <span>created this issue</span>
                    } @else if (log.action === 'COMMENTED') {
                      <span>added a comment</span>
                    } @else {
                      <span>changed <strong>{{ log.fieldChanged }}</strong> from
                        <code>{{ log.oldValue || 'none' }}</code> to <code>{{ log.newValue }}</code></span>
                    }
                  </div>
                </div>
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
    .back-link { color: var(--primary); text-decoration: none; font-size: 0.9rem; }
    .back-link:hover { text-decoration: underline; }
    .issue-header { display: flex; justify-content: space-between; align-items: center; margin: 1rem 0 0.5rem; }
    .issue-header h2 { margin: 0; }
    .header-actions { display: flex; gap: 0.5rem; }
    .btn-danger { padding: 0.5rem 1rem; background: var(--danger); color: #fff; border: none; border-radius: var(--radius-sm); cursor: pointer; }
    .edit-title { font-size: 1.4rem; flex: 1; padding: 0.4rem; border: 1px solid var(--border); border-radius: var(--radius-sm); background: var(--input-bg); color: var(--text); }

    .meta-row { display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap; margin-bottom: 1rem; }
    .status-badge { padding: 0.2rem 0.6rem; border-radius: 20px; font-size: 0.7rem; font-weight: 600; text-transform: uppercase; }
    .open { background: var(--status-open-bg); color: var(--status-open); }
    .in_progress { background: var(--status-progress-bg); color: var(--status-progress); }
    .closed { background: var(--status-closed-bg); color: var(--status-closed); }

    .priority-pill { padding: 0.15rem 0.5rem; border-radius: 20px; font-size: 0.7rem; font-weight: 600; text-transform: uppercase; }
    .priority-low { background: var(--priority-low-bg); color: var(--priority-low); }
    .priority-medium { background: var(--priority-medium-bg); color: var(--priority-medium); }
    .priority-high { background: var(--priority-high-bg); color: var(--priority-high); }
    .priority-critical { background: var(--priority-critical-bg); color: var(--priority-critical); font-weight: 700; }

    .meta-label { color: var(--text-muted); font-size: 0.9rem; }
    .tag { background: #e8eaf6; color: #3f51b5; padding: 0.1rem 0.4rem; border-radius: 20px; font-size: 0.7rem; font-weight: 500; }

    .description-card {
      background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-md);
      padding: 1.25rem; margin: 1rem 0; box-shadow: var(--shadow-sm);
    }
    .description-card h3 { margin: 0 0 0.5rem; font-size: 1rem; }
    .description-card p { margin: 0; line-height: 1.6; color: var(--text); }

    .edit-form { padding: 1rem; border: 1px solid var(--border); border-radius: var(--radius-md); margin: 1rem 0; background: var(--surface); }
    .edit-row { margin-bottom: 0.75rem; }
    .edit-row label { display: block; font-weight: 500; margin-bottom: 0.25rem; font-size: 0.9rem; }
    .edit-row input, .edit-row select, .edit-row textarea { width: 100%; padding: 0.5rem; border: 1px solid var(--border); border-radius: var(--radius-sm); box-sizing: border-box; background: var(--input-bg); color: var(--text); }
    .edit-actions { display: flex; gap: 0.5rem; }

    .tabs { display: flex; gap: 0; border-bottom: 2px solid var(--border); margin: 1.5rem 0 1rem; }
    .tabs button { padding: 0.6rem 1.25rem; border: none; background: none; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -2px; font-size: 0.9rem; color: var(--text-muted); transition: color 0.2s; }
    .tabs button.active { border-bottom-color: var(--primary); color: var(--primary); font-weight: 600; }
    .tabs button:hover:not(.active) { color: var(--text); }

    /* Comments with avatars */
    .comment { display: flex; gap: 0.75rem; padding: 0.75rem 0; border-bottom: 1px solid var(--border-light); }
    .avatar {
      width: 36px; height: 36px; border-radius: 50%; background: var(--primary);
      color: #fff; display: flex; align-items: center; justify-content: center;
      font-weight: 600; font-size: 0.85rem; flex-shrink: 0;
    }
    .comment-body { flex: 1; }
    .comment-header { display: flex; justify-content: space-between; margin-bottom: 0.25rem; }
    .comment-date { color: var(--text-faint); font-size: 0.8rem; }
    .comment-body p { margin: 0; line-height: 1.5; }
    .add-comment { margin-top: 1rem; }
    .add-comment textarea { width: 100%; padding: 0.5rem; border: 1px solid var(--border); border-radius: var(--radius-sm); box-sizing: border-box; margin-bottom: 0.5rem; background: var(--input-bg); color: var(--text); }

    /* Activity timeline */
    .timeline { padding-left: 1.5rem; position: relative; }
    .timeline::before {
      content: ''; position: absolute; left: 7px; top: 0; bottom: 0;
      width: 2px; background: var(--border);
    }
    .timeline-item { display: flex; gap: 1rem; padding: 0.75rem 0; position: relative; }
    .timeline-dot {
      width: 14px; height: 14px; border-radius: 50%; flex-shrink: 0;
      margin-left: -1.5rem; z-index: 1; border: 2px solid var(--surface);
    }
    .dot-created { background: var(--status-open); }
    .dot-comment { background: #7c4dff; }
    .dot-change { background: #ff9800; }
    .timeline-content { flex: 1; }
    .timeline-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.25rem; }
    .timeline-date { color: var(--text-faint); font-size: 0.8rem; }
    .timeline-body { font-size: 0.9rem; color: var(--text); }
    .timeline-body code { background: var(--surface-hover); padding: 0.1rem 0.3rem; border-radius: 3px; font-size: 0.85rem; }

    .empty { color: var(--text-faint); text-align: center; padding: 2rem; }
    .btn-primary { padding: 0.5rem 1rem; background: var(--primary); color: #fff; border: none; border-radius: var(--radius-sm); cursor: pointer; font-weight: 500; }
    .btn-primary:hover { background: var(--primary-dark); }
    .btn-primary:disabled { opacity: 0.5; }
    .btn-secondary { padding: 0.5rem 1rem; background: var(--surface-hover); color: var(--text); border: 1px solid var(--border); border-radius: var(--radius-sm); cursor: pointer; }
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
    private wsService: WebSocketService,
    private toast: ToastService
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
        this.toast.success('Issue updated');
      }
    });
  }

  addComment() {
    if (!this.issue || !this.newComment.trim()) return;
    this.commentService.addComment(this.issue.id, this.newComment.trim()).subscribe({
      next: (comment) => {
        this.comments.push(comment);
        this.newComment = '';
        this.toast.success('Comment added');
      }
    });
  }

  deleteIssue() {
    if (!this.issue) return;
    if (!confirm(`Delete issue "${this.issue.title}"?`)) return;
    const projectId = this.issue.projectId;
    this.issueService.delete(this.issue.id).subscribe(() => {
      this.toast.success('Issue deleted');
      this.router.navigate(['/issues'], { queryParams: { projectId } });
    });
  }
}
