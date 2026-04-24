import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Student, StudentRequest, PROGRAMS } from '../../../../core/models/student.model';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="modal-backdrop" (click)="onClose()">
      <div class="modal-box" (click)="$event.stopPropagation()">

        <div class="modal-header">
          <div class="modal-title-group">
            <span class="modal-icon">{{ editMode ? '✏️' : '🎓' }}</span>
            <h2 class="modal-title">{{ editMode ? 'Editar Estudiante' : 'Nuevo Estudiante' }}</h2>
          </div>
          <button class="btn-close" (click)="onClose()">✕</button>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="modal-form">

          <div class="form-row">
            <div class="form-group">
              <label>Nombre <span class="required">*</span></label>
              <input formControlName="firstName" placeholder="Ej: Carlos" [class.invalid]="isInvalid('firstName')">
              <span class="error" *ngIf="isInvalid('firstName')">Mínimo 2 caracteres</span>
            </div>
            <div class="form-group">
              <label>Apellido <span class="required">*</span></label>
              <input formControlName="lastName" placeholder="Ej: García" [class.invalid]="isInvalid('lastName')">
              <span class="error" *ngIf="isInvalid('lastName')">Mínimo 2 caracteres</span>
            </div>
          </div>

          <div class="form-group">
            <label>Email <span class="required">*</span></label>
            <input formControlName="email" type="email" placeholder="carlos@university.edu" [class.invalid]="isInvalid('email')">
            <span class="error" *ngIf="isInvalid('email')">Email inválido</span>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Teléfono</label>
              <input formControlName="phone" placeholder="+573001234567">
            </div>
            <div class="form-group">
              <label>Fecha de nacimiento</label>
              <input formControlName="birthDate" type="date">
            </div>
          </div>

          <div class="form-group">
            <label>Programa <span class="required">*</span></label>
            <select formControlName="program" [class.invalid]="isInvalid('program')">
              <option value="">— Seleccionar programa —</option>
              <option *ngFor="let p of programs" [value]="p">{{ p }}</option>
            </select>
            <span class="error" *ngIf="isInvalid('program')">Selecciona un programa</span>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Semestre <span class="required">*</span></label>
              <input formControlName="semester" type="number" min="1" max="12" placeholder="1–12" [class.invalid]="isInvalid('semester')">
              <span class="error" *ngIf="isInvalid('semester')">Entre 1 y 12</span>
            </div>
            <div class="form-group">
              <label>Promedio (GPA)</label>
              <input formControlName="gpa" type="number" step="0.1" min="0" max="5" placeholder="0.0 – 5.0">
            </div>
          </div>

          <div class="form-group" *ngIf="editMode">
            <label>Estado</label>
            <select formControlName="status">
              <option value="ACTIVE">Activo</option>
              <option value="INACTIVE">Inactivo</option>
              <option value="GRADUATED">Graduado</option>
              <option value="SUSPENDED">Suspendido</option>
            </select>
          </div>

          <div class="form-actions">
            <button type="button" class="btn-secondary" (click)="onClose()">Cancelar</button>
            <button type="submit" class="btn-primary" [disabled]="form.invalid || loading">
              <span *ngIf="loading" class="spinner"></span>
              {{ loading ? 'Guardando...' : (editMode ? 'Actualizar' : 'Registrar') }}
            </button>
          </div>

        </form>
      </div>
    </div>
  `,
  styles: [`
    .modal-backdrop {
      position: fixed; inset: 0;
      background: rgba(0,0,0,0.65);
      display: flex; align-items: center; justify-content: center;
      z-index: 900; padding: 1rem;
      animation: fadeIn .15s ease;
    }
    .modal-box {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      width: 100%; max-width: 560px;
      max-height: 90vh; overflow-y: auto;
      animation: slideUp .22s ease;
    }
    .modal-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 1.5rem 1.5rem 0;
    }
    .modal-title-group { display: flex; align-items: center; gap: .6rem; }
    .modal-icon { font-size: 1.5rem; }
    .modal-title { font-size: 1.25rem; font-weight: 700; color: var(--text-primary); margin: 0; }
    .btn-close {
      background: none; border: none; color: var(--text-secondary);
      font-size: 1.1rem; cursor: pointer; padding: .3rem .5rem; border-radius: 6px;
      transition: background .2s;
    }
    .btn-close:hover { background: var(--surface-hover); }
    .modal-form { padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .form-group { display: flex; flex-direction: column; gap: .35rem; }
    label { font-size: .82rem; font-weight: 600; color: var(--text-secondary); text-transform: uppercase; letter-spacing: .04em; }
    .required { color: var(--accent); }
    input, select {
      padding: .65rem .9rem;
      border: 1.5px solid var(--border);
      border-radius: 10px;
      background: var(--bg);
      color: var(--text-primary);
      font-family: inherit; font-size: .95rem;
      transition: border-color .2s, box-shadow .2s;
      outline: none;
    }
    input:focus, select:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(99,102,241,.15);
    }
    input.invalid, select.invalid { border-color: var(--danger); }
    .error { font-size: .78rem; color: var(--danger); }
    .form-actions { display: flex; gap: .75rem; justify-content: flex-end; margin-top: .5rem; }
    .btn-secondary {
      padding: .65rem 1.4rem; border-radius: 10px;
      border: 1.5px solid var(--border); background: transparent;
      color: var(--text-secondary); cursor: pointer; font-family: inherit; font-size: .9rem;
      transition: all .2s;
    }
    .btn-secondary:hover { background: var(--surface-hover); }
    .btn-primary {
      padding: .65rem 1.6rem; border-radius: 10px;
      border: none; background: var(--accent);
      color: #fff; cursor: pointer; font-family: inherit; font-size: .9rem; font-weight: 600;
      display: flex; align-items: center; gap: .5rem;
      transition: all .2s;
    }
    .btn-primary:hover:not(:disabled) { filter: brightness(1.1); }
    .btn-primary:disabled { opacity: .6; cursor: not-allowed; }
    .spinner {
      width: 14px; height: 14px;
      border: 2px solid rgba(255,255,255,.4);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin .7s linear infinite;
    }
    @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
    @keyframes slideUp { from { transform: translateY(24px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
    @keyframes spin { to { transform: rotate(360deg) } }
    @media (max-width: 500px) { .form-row { grid-template-columns: 1fr; } }
  `]
})
export class StudentFormComponent implements OnInit {
  @Input() student: Student | null = null;
  @Input() loading = false;
  @Output() submitted = new EventEmitter<StudentRequest>();
  @Output() closed = new EventEmitter<void>();

  private fb = inject(FormBuilder);

  programs = PROGRAMS;
  editMode = false;

  form = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    lastName:  ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email:     ['', [Validators.required, Validators.email]],
    phone:     [''],
    program:   ['', Validators.required],
    semester:  [null as number | null, [Validators.required, Validators.min(1), Validators.max(12)]],
    gpa:       [null as number | null, [Validators.min(0), Validators.max(5)]],
    birthDate: [''],
    status:    ['ACTIVE']
  });

  ngOnInit() {
    if (this.student) {
      this.editMode = true;
      this.form.patchValue({
        firstName: this.student.firstName,
        lastName:  this.student.lastName,
        email:     this.student.email,
        phone:     this.student.phone ?? '',
        program:   this.student.program,
        semester:  this.student.semester,
        gpa:       this.student.gpa ?? null,
        birthDate: this.student.birthDate ?? '',
        status:    this.student.status
      });
    }
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field) as AbstractControl;
    return c.invalid && (c.dirty || c.touched);
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.value;
    const req: StudentRequest = {
      firstName: v.firstName!,
      lastName:  v.lastName!,
      email:     v.email!,
      phone:     v.phone || undefined,
      program:   v.program!,
      semester:  v.semester!,
      gpa:       v.gpa ?? undefined,
      birthDate: v.birthDate || undefined,
      status:    (v.status as any) || 'ACTIVE'
    };
    this.submitted.emit(req);
  }

  onClose() { this.closed.emit(); }
}
