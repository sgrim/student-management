import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StudentService } from '../../../../core/services/student.service';
import { Student, StudentRequest, STATUS_LABELS } from '../../../../core/models/student.model';
import { StudentFormComponent } from '../../components/student-form/student-form.component';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [CommonModule, FormsModule, StudentFormComponent, ConfirmDialogComponent],
  template: `
    <div class="layout">

      <!-- SIDEBAR -->
      <aside class="sidebar">
        <div class="brand">
          <span class="brand-icon">🎓</span>
          <span class="brand-name">EduManager</span>
        </div>
        <nav class="nav">
          <a class="nav-item active">
            <span class="nav-icon">👥</span> Estudiantes
          </a>
        </nav>
        <div class="sidebar-footer">
          <div class="stat-card">
            <span class="stat-label">Activos</span>
            <span class="stat-value">{{ activeCount() }}</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Total</span>
            <span class="stat-value">{{ students().length }}</span>
          </div>
        </div>
      </aside>

      <!-- MAIN -->
      <main class="main">

        <!-- TOPBAR -->
        <header class="topbar">
          <div class="topbar-left">
            <h1 class="page-title">Estudiantes</h1>
            <span class="page-sub">Gestión de registros académicos</span>
          </div>
          <button class="btn-add" (click)="openCreate()">
            <span>＋</span> Nuevo Estudiante
          </button>
        </header>

        <!-- TOAST -->
        <div class="toast" *ngIf="toast()" [class]="'toast toast--' + toastType()">
          {{ toast() }}
        </div>

        <!-- SEARCH & FILTER -->
        <div class="toolbar">
          <div class="search-wrap">
            <span class="search-icon">🔍</span>
            <input class="search-input" [(ngModel)]="searchQuery"
              (input)="onSearch()" placeholder="Buscar por nombre o email…">
            <button class="search-clear" *ngIf="searchQuery" (click)="clearSearch()">✕</button>
          </div>
          <div class="count-badge">{{ filtered().length }} resultado{{ filtered().length !== 1 ? 's' : '' }}</div>
        </div>

        <!-- TABLE -->
        <div class="table-wrap">
          <div class="loading-overlay" *ngIf="loading()">
            <div class="spinner-lg"></div>
          </div>

          <table class="table" *ngIf="filtered().length > 0; else emptyState">
            <thead>
              <tr>
                <th>#</th>
                <th>Estudiante</th>
                <th>Email</th>
                <th>Programa</th>
                <th>Semestre</th>
                <th>GPA</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of filtered(); let i = index" class="row-animate">
                <td class="td-id">{{ s.id }}</td>
                <td class="td-name">
                  <div class="avatar">{{ initials(s) }}</div>
                  <div>
                    <span class="name">{{ s.fullName }}</span>
                  </div>
                </td>
                <td class="td-email">{{ s.email }}</td>
                <td class="td-program">
                  <span class="program-tag">{{ s.program }}</span>
                </td>
                <td class="td-center">{{ s.semester }}°</td>
                <td class="td-center">
                  <span class="gpa" [class]="gpaClass(s.gpa)">
                    {{ s.gpa != null ? s.gpa.toFixed(1) : '—' }}
                  </span>
                </td>
                <td>
                  <span class="status-badge" [class]="'status-' + s.status.toLowerCase()">
                    {{ statusLabel(s.status) }}
                  </span>
                </td>
                <td class="td-actions">
                  <button class="btn-icon btn-edit" title="Editar" (click)="openEdit(s)">✏️</button>
                  <button class="btn-icon btn-delete" title="Eliminar" (click)="confirmDelete(s)">🗑️</button>
                </td>
              </tr>
            </tbody>
          </table>

          <ng-template #emptyState>
            <div class="empty" *ngIf="!loading()">
              <span class="empty-icon">📭</span>
              <p class="empty-text">{{ searchQuery ? 'Sin resultados para "' + searchQuery + '"' : 'No hay estudiantes registrados' }}</p>
              <button class="btn-add" (click)="openCreate()" *ngIf="!searchQuery">Agregar primero</button>
            </div>
          </ng-template>
        </div>

      </main>
    </div>

    <!-- MODALS -->
    <app-student-form
      *ngIf="showForm()"
      [student]="selectedStudent()"
      [loading]="formLoading()"
      (submitted)="onFormSubmit($event)"
      (closed)="closeForm()"
    />

    <app-confirm-dialog
      *ngIf="showConfirm()"
      [message]="'¿Eliminar a ' + selectedStudent()?.fullName + '? Esta acción no se puede deshacer.'"
      (confirmed)="onDeleteConfirmed()"
      (cancelled)="showConfirm.set(false)"
    />
  `,
  styles: [`
    :host {
      --bg: #0f1117;
      --surface: #16181f;
      --surface-hover: #1e2029;
      --border: #2a2d3a;
      --accent: #6366f1;
      --accent-soft: rgba(99,102,241,.12);
      --text-primary: #f1f1f3;
      --text-secondary: #8b8fa8;
      --success: #22c55e;
      --warning: #f59e0b;
      --danger: #ef4444;
      --info: #3b82f6;
      display: block; min-height: 100vh;
      font-family: 'Sora', sans-serif;
      background: var(--bg); color: var(--text-primary);
    }

    .layout { display: flex; min-height: 100vh; }

    /* SIDEBAR */
    .sidebar {
      width: 220px; flex-shrink: 0;
      background: var(--surface);
      border-right: 1px solid var(--border);
      display: flex; flex-direction: column;
      padding: 1.5rem 1rem;
      position: sticky; top: 0; height: 100vh;
    }
    .brand { display: flex; align-items: center; gap: .6rem; margin-bottom: 2rem; padding: 0 .5rem; }
    .brand-icon { font-size: 1.6rem; }
    .brand-name { font-size: 1.1rem; font-weight: 700; color: var(--text-primary); }
    .nav { flex: 1; }
    .nav-item {
      display: flex; align-items: center; gap: .6rem;
      padding: .65rem .85rem; border-radius: 10px;
      color: var(--text-secondary); font-size: .9rem; font-weight: 500;
      cursor: pointer; text-decoration: none; transition: all .2s;
    }
    .nav-item.active, .nav-item:hover {
      background: var(--accent-soft); color: var(--accent);
    }
    .nav-icon { font-size: 1rem; }
    .sidebar-footer { display: flex; flex-direction: column; gap: .6rem; }
    .stat-card {
      background: var(--bg); border: 1px solid var(--border);
      border-radius: 10px; padding: .7rem 1rem;
      display: flex; justify-content: space-between; align-items: center;
    }
    .stat-label { font-size: .75rem; color: var(--text-secondary); text-transform: uppercase; letter-spacing: .05em; }
    .stat-value { font-size: 1.3rem; font-weight: 700; color: var(--accent); font-family: 'JetBrains Mono', monospace; }

    /* MAIN */
    .main { flex: 1; display: flex; flex-direction: column; overflow: hidden; }

    .topbar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 1.5rem 2rem 1rem;
      border-bottom: 1px solid var(--border);
      background: var(--surface);
    }
    .page-title { font-size: 1.5rem; font-weight: 700; margin: 0; }
    .page-sub { font-size: .82rem; color: var(--text-secondary); margin-top: .15rem; display: block; }

    .btn-add {
      display: flex; align-items: center; gap: .4rem;
      padding: .65rem 1.3rem; border-radius: 10px;
      border: none; background: var(--accent);
      color: #fff; cursor: pointer; font-family: inherit;
      font-size: .9rem; font-weight: 600;
      transition: all .2s; white-space: nowrap;
    }
    .btn-add:hover { filter: brightness(1.12); transform: translateY(-1px); }

    /* TOAST */
    .toast {
      margin: 1rem 2rem 0;
      padding: .75rem 1.2rem;
      border-radius: 10px;
      font-size: .9rem; font-weight: 500;
      animation: slideDown .25s ease;
    }
    .toast--success { background: rgba(34,197,94,.15); border: 1px solid rgba(34,197,94,.3); color: #4ade80; }
    .toast--error   { background: rgba(239,68,68,.15);  border: 1px solid rgba(239,68,68,.3);  color: #f87171; }

    /* TOOLBAR */
    .toolbar {
      display: flex; align-items: center; gap: 1rem;
      padding: 1rem 2rem;
    }
    .search-wrap {
      position: relative; flex: 1; max-width: 400px;
      display: flex; align-items: center;
    }
    .search-icon { position: absolute; left: .85rem; font-size: .9rem; pointer-events: none; }
    .search-input {
      width: 100%; padding: .6rem .9rem .6rem 2.4rem;
      border: 1.5px solid var(--border);
      border-radius: 10px; background: var(--surface);
      color: var(--text-primary); font-family: inherit; font-size: .9rem;
      outline: none; transition: border-color .2s;
    }
    .search-input:focus { border-color: var(--accent); }
    .search-clear {
      position: absolute; right: .7rem;
      background: none; border: none; color: var(--text-secondary);
      cursor: pointer; font-size: .85rem; padding: .2rem .3rem;
    }
    .count-badge {
      font-size: .78rem; font-weight: 600;
      color: var(--text-secondary);
      white-space: nowrap;
    }

    /* TABLE */
    .table-wrap {
      flex: 1; overflow: auto;
      padding: 0 2rem 2rem;
      position: relative;
    }
    .loading-overlay {
      position: absolute; inset: 0;
      display: flex; align-items: center; justify-content: center;
      background: rgba(15,17,23,.6); z-index: 10;
    }
    .spinner-lg {
      width: 36px; height: 36px;
      border: 3px solid var(--border);
      border-top-color: var(--accent);
      border-radius: 50%;
      animation: spin .8s linear infinite;
    }

    .table { width: 100%; border-collapse: collapse; }
    .table thead tr {
      border-bottom: 1px solid var(--border);
    }
    .table th {
      padding: .75rem 1rem;
      text-align: left; font-size: .72rem; font-weight: 600;
      color: var(--text-secondary); text-transform: uppercase; letter-spacing: .06em;
      white-space: nowrap;
    }
    .table td {
      padding: .85rem 1rem;
      border-bottom: 1px solid rgba(42,45,58,.5);
      font-size: .88rem; vertical-align: middle;
    }
    .table tbody tr { transition: background .15s; }
    .table tbody tr:hover { background: var(--surface-hover); }

    .td-id { color: var(--text-secondary); font-family: 'JetBrains Mono', monospace; font-size: .8rem; }
    .td-name { display: flex; align-items: center; gap: .75rem; }
    .avatar {
      width: 34px; height: 34px; border-radius: 50%;
      background: var(--accent-soft); border: 1.5px solid var(--accent);
      display: flex; align-items: center; justify-content: center;
      font-size: .72rem; font-weight: 700; color: var(--accent);
      flex-shrink: 0;
    }
    .name { font-weight: 600; color: var(--text-primary); }
    .td-email { color: var(--text-secondary); font-size: .83rem; }
    .program-tag {
      background: rgba(99,102,241,.1); border: 1px solid rgba(99,102,241,.25);
      color: #a5b4fc; border-radius: 6px;
      padding: .2rem .6rem; font-size: .78rem; font-weight: 500;
      white-space: nowrap;
    }
    .td-center { text-align: center; }
    .gpa { font-family: 'JetBrains Mono', monospace; font-weight: 600; font-size: .85rem; }
    .gpa-high { color: var(--success); }
    .gpa-mid  { color: var(--warning); }
    .gpa-low  { color: var(--danger); }

    .status-badge {
      padding: .25rem .7rem; border-radius: 20px;
      font-size: .75rem; font-weight: 600;
      display: inline-block;
    }
    .status-active     { background: rgba(34,197,94,.12); color: #4ade80; }
    .status-inactive   { background: rgba(139,143,168,.12); color: #8b8fa8; }
    .status-graduated  { background: rgba(99,102,241,.12); color: #a5b4fc; }
    .status-suspended  { background: rgba(239,68,68,.12); color: #f87171; }

    .td-actions { display: flex; gap: .4rem; }
    .btn-icon {
      background: none; border: 1px solid var(--border);
      border-radius: 7px; padding: .35rem .5rem;
      cursor: pointer; font-size: .9rem;
      transition: all .2s;
    }
    .btn-edit:hover   { background: rgba(99,102,241,.15); border-color: var(--accent); }
    .btn-delete:hover { background: rgba(239,68,68,.15);  border-color: var(--danger); }

    .empty {
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; padding: 5rem 2rem;
      gap: 1rem; text-align: center;
    }
    .empty-icon { font-size: 3rem; }
    .empty-text { color: var(--text-secondary); margin: 0; }

    @keyframes spin { to { transform: rotate(360deg) } }
    @keyframes slideDown { from { transform: translateY(-8px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
    @keyframes slideUp   { from { transform: translateY(24px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }

    @media (max-width: 768px) {
      .sidebar { display: none; }
      .topbar, .toolbar, .table-wrap { padding-left: 1rem; padding-right: 1rem; }
      .td-email, .td-program { display: none; }
    }
  `]
})
export class StudentListComponent implements OnInit {
  private svc = inject(StudentService);

  students    = signal<Student[]>([]);
  loading     = signal(false);
  formLoading = signal(false);
  showForm    = signal(false);
  showConfirm = signal(false);
  selectedStudent = signal<Student | null>(null);
  activeCount = signal(0);
  toast       = signal('');
  toastType   = signal<'success'|'error'>('success');
  searchQuery = '';

  filtered = computed(() => {
    const q = this.searchQuery.toLowerCase();
    if (!q) return this.students();
    return this.students().filter(s =>
      s.fullName.toLowerCase().includes(q) || s.email.toLowerCase().includes(q) ||
      s.program.toLowerCase().includes(q)
    );
  });

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.svc.getAll().subscribe({
      next: data => { this.students.set(data); this.loading.set(false); this.loadCount(); },
      error: () => { this.loading.set(false); this.showToast('Error al cargar estudiantes', 'error'); }
    });
  }

  loadCount() {
    this.svc.getActiveCount().subscribe({ next: n => this.activeCount.set(n) });
  }

  onSearch() { /* computed reacts automatically */ }
  clearSearch() { this.searchQuery = ''; }

  openCreate() { this.selectedStudent.set(null); this.showForm.set(true); }
  openEdit(s: Student) { this.selectedStudent.set(s); this.showForm.set(true); }
  closeForm() { this.showForm.set(false); this.selectedStudent.set(null); }

  confirmDelete(s: Student) { this.selectedStudent.set(s); this.showConfirm.set(true); }

  onFormSubmit(req: StudentRequest) {
    this.formLoading.set(true);
    const s = this.selectedStudent();
    const op = s ? this.svc.update(s.id, req) : this.svc.create(req);
    op.subscribe({
      next: saved => {
        this.formLoading.set(false);
        this.closeForm();
        if (s) {
          this.students.update(list => list.map(x => x.id === saved.id ? saved : x));
          this.showToast('Estudiante actualizado correctamente', 'success');
        } else {
          this.students.update(list => [...list, saved]);
          this.showToast('Estudiante registrado correctamente', 'success');
        }
        this.loadCount();
      },
      error: (err) => {
        this.formLoading.set(false);
        this.showToast(err.userMessage ?? 'Error al guardar', 'error');
      }
    });
  }

  onDeleteConfirmed() {
    const s = this.selectedStudent();
    if (!s) return;
    this.showConfirm.set(false);
    this.svc.delete(s.id).subscribe({
      next: () => {
        this.students.update(list => list.filter(x => x.id !== s.id));
        this.showToast(`${s.fullName} eliminado correctamente`, 'success');
        this.loadCount();
      },
      error: (err) => this.showToast(err.userMessage ?? 'Error al eliminar', 'error')
    });
  }

  initials(s: Student) {
    return (s.firstName[0] + s.lastName[0]).toUpperCase();
  }

  statusLabel(status: string) {
    return STATUS_LABELS[status as keyof typeof STATUS_LABELS] ?? status;
  }

  gpaClass(gpa?: number) {
    if (gpa == null) return '';
    if (gpa >= 4.0) return 'gpa gpa-high';
    if (gpa >= 3.0) return 'gpa gpa-mid';
    return 'gpa gpa-low';
  }

  showToast(msg: string, type: 'success'|'error') {
    this.toast.set(msg); this.toastType.set(type);
    setTimeout(() => this.toast.set(''), 3500);
  }
}
