import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

interface Message {
  _id?: string;
  text: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  messages: Message[] = [];
  loading = false;
  error = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.fetchMessages();
  }

  fetchMessages(): void {
    this.loading = true;
    this.error = '';

    this.http
      .get<Message[]>('http://localhost:4000/api/messages')
      .subscribe({
        next: (data) => {
          this.messages = data;
          this.loading = false;
        },
        error: () => {
          this.error = 'Cannot load messages from backend.';
          this.loading = false;
        },
      });
  }

  addMessage(): void {
    const text = prompt('Enter new message:');
    if (!text) return;

    this.http
      .post<Message>('http://localhost:4000/api/messages', { text })
      .subscribe({
        next: (msg) => {
          this.messages = [msg, ...this.messages];
        },
        error: () => {
          this.error = 'Cannot create new message.';
        },
      });
  }
}
