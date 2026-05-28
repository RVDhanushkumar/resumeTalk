import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../core/api.service';
import { Resume } from '../../core/models';

@Component({
  standalone: true,
  imports: [DatePipe],
  templateUrl: './resumes.component.html',
  styleUrl: './resumes.component.scss',
})
export class ResumesComponent {
  private api = inject(ApiService);
  private router = inject(Router);

  resumes = signal<Resume[]>([]);
  loading = signal(true);
  uploading = signal(false);
  error = signal('');
  isDragOver = signal(false);

  constructor() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.listResumes().subscribe({
      next: (res) => {
        this.resumes.set(res.resumes);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load resumes');
        this.loading.set(false);
      },
    });
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.uploadFile(file);
    input.value = '';
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave() {
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) this.uploadFile(file);
  }

  private uploadFile(file: File) {
    this.uploading.set(true);
    this.error.set('');
    this.api.uploadResume(file).subscribe({
      next: () => {
        this.uploading.set(false);
        this.load();
      },
      error: (err) => {
        this.error.set(err.error?.error || 'Upload failed');
        this.uploading.set(false);
      },
    });
  }

  openChat(id: string) {
    this.router.navigate(['/chat', id]);
  }

  remove(id: string, event: Event) {
    event.stopPropagation();
    if (!confirm('Delete this resume and all its chat history?')) return;
    this.api.deleteResume(id).subscribe({
      next: () => this.load(),
      error: () => this.error.set('Failed to delete'),
    });
  }
}