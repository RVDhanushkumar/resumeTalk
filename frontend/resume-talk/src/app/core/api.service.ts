import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Resume, Message, AskResponse } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  listResumes() {
    return this.http.get<{ resumes: Resume[] }>(`${environment.apiUrl}/resumes`);
  }

  uploadResume(file: File) {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<Resume>(`${environment.apiUrl}/resumes`, form);
  }

  deleteResume(id: string) {
    return this.http.delete<{ status: string }>(`${environment.apiUrl}/resumes/${id}`);
  }

  getMessages(resumeId: string) {
    return this.http.get<{ messages: Message[] }>(
      `${environment.apiUrl}/resumes/${resumeId}/messages`
    );
  }

  ask(resumeId: string, question: string) {
    return this.http.post<AskResponse>(
      `${environment.apiUrl}/resumes/${resumeId}/ask`,
      { question }
    );
  }
}