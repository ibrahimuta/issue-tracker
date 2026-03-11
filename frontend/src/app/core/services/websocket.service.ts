import { Injectable, OnDestroy } from '@angular/core';
import { Client, IMessage } from '@stomp/stompjs';
import { Subject, Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class WebSocketService implements OnDestroy {
  private client: Client | null = null;
  private subscriptions = new Map<string, Subject<any>>();

  constructor(private authService: AuthService) {}

  connect(): void {
    if (this.client?.active) return;

    const wsUrl = `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws/websocket`;

    this.client = new Client({
      brokerURL: wsUrl,
      reconnectDelay: 5000,
      onConnect: () => {
        this.subscriptions.forEach((subject, dest) => {
          this.client!.subscribe(dest, (msg: IMessage) => {
            subject.next(JSON.parse(msg.body));
          });
        });
      }
    });

    this.client.activate();
  }

  watch<T>(destination: string): Observable<T> {
    if (!this.subscriptions.has(destination)) {
      this.subscriptions.set(destination, new Subject<T>());
      if (this.client?.connected) {
        this.client.subscribe(destination, (msg: IMessage) => {
          this.subscriptions.get(destination)?.next(JSON.parse(msg.body));
        });
      }
    }
    return this.subscriptions.get(destination)!.asObservable() as Observable<T>;
  }

  disconnect(): void {
    this.client?.deactivate();
    this.subscriptions.forEach(s => s.complete());
    this.subscriptions.clear();
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
