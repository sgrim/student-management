import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Student, StudentRequest, ApiResponse } from '../models/student.model';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/students`;

  getAll(search?: string): Observable<Student[]> {
    let params = new HttpParams();
    if (search?.trim()) params = params.set('search', search.trim());
    return this.http.get<ApiResponse<Student[]>>(this.baseUrl, { params })
      .pipe(map(r => r.data));
  }

  getById(id: number): Observable<Student> {
    return this.http.get<ApiResponse<Student>>(`${this.baseUrl}/${id}`)
      .pipe(map(r => r.data));
  }

  create(request: StudentRequest): Observable<Student> {
    return this.http.post<ApiResponse<Student>>(this.baseUrl, request)
      .pipe(map(r => r.data));
  }

  update(id: number, request: StudentRequest): Observable<Student> {
    return this.http.put<ApiResponse<Student>>(`${this.baseUrl}/${id}`, request)
      .pipe(map(r => r.data));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`)
      .pipe(map(() => void 0));
  }

  getActiveCount(): Observable<number> {
    return this.http.get<ApiResponse<number>>(`${this.baseUrl}/stats/active-count`)
      .pipe(map(r => r.data));
  }
}
