import { Component, ElementRef, ViewChild, inject, signal, AfterViewChecked } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../core/api.service';
import { Message } from '../../core/models';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss',
})
export class ChatComponent implements AfterViewChecked {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);

  @ViewChild('scrollContainer') scrollContainer?: ElementRef<HTMLDivElement>;

  resumeId = this.route.snapshot.paramMap.get('id')!;
  messages = signal<Message[]>([]);
  loading = signal(true);
  thinking = signal(false);
  question = '';

  private shouldScroll = false;

  suggestions = [
    'What are this person\'s strongest skills?',
    'Summarize their work history.',
    'Which roles would they be a good fit for?',
    'What\'s missing or could be improved?',
  ];

  constructor() {
    this.api.getMessages(this.resumeId).subscribe({
      next: (res) => {
        this.messages.set(res.messages);
        this.loading.set(false);
        this.shouldScroll = true;
      },
      error: () => this.loading.set(false),
    });
  }

  ngAfterViewChecked() {
    if (this.shouldScroll && this.scrollContainer) {
      const el = this.scrollContainer.nativeElement;
      el.scrollTop = el.scrollHeight;
      this.shouldScroll = false;
    }
  }

  useSuggestion(s: string) {
    this.question = s;
    this.send();
  }

  send() {
    const q = this.question.trim();
    if (!q || this.thinking()) return;

    const now = new Date().toISOString();
    this.messages.update((m) => [
      ...m,
      { id: 'temp-' + Date.now(), role: 'user', content: q, createdAt: now },
    ]);
    this.question = '';
    this.thinking.set(true);
    this.shouldScroll = true;

    this.api.ask(this.resumeId, q).subscribe({
      next: (res) => {
        this.messages.update((m) => [
          ...m,
          { id: res.messageId, role: 'assistant', content: res.answer, createdAt: res.createdAt },
        ]);
        this.thinking.set(false);
        this.shouldScroll = true;
      },
      error: (err) => {
        this.messages.update((m) => [
          ...m,
          {
            id: 'err-' + Date.now(),
            role: 'assistant',
            content: '⚠️ ' + (err.error?.error || 'Something went wrong.'),
            createdAt: new Date().toISOString(),
          },
        ]);
        this.thinking.set(false);
        this.shouldScroll = true;
      },
    });
  }
}