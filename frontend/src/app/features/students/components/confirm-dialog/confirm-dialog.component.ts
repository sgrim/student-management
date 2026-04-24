import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dialog-backdrop" (click)="onCancel()">
      <div class="dialog-box" (click)="$event.stopPropagation()">
        <div class="dialog-icon">⚠️</div>
        <h3 class="dialog-title">{{ title }}</h3>
        <p class="dialog-message">{{ message }}</p>
        <div class="dialog-actions">
          <button class="btn-cancel" (click)="onCancel()">Cancelar</button>
          <button class="btn-confirm" (click)="onConfirm()">Eliminar</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dialog-backdrop {
      position: fixed; inset: 0;
      background: rgba(0,0,0,0.6);
      display: flex; align-items: center; justify-content: center;
      z-index: 1000;
      animation: fadeIn .15s ease;
    }
    .dialog-box {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 2rem;
      width: 90%; max-width: 400px;
      text-align: center;
      animation: slideUp .2s ease;
    }
    .dialog-icon { font-size: 2.5rem; margin-bottom: .75rem; }
    .dialog-title { font-size: 1.2rem; font-weight: 600; color: var(--text-primary); margin: 0 0 .5rem; }
    .dialog-message { color: var(--text-secondary); font-size: .9rem; margin: 0 0 1.5rem; line-height: 1.5; }
    .dialog-actions { display: flex; gap: .75rem; justify-content: center; }
    .btn-cancel {
      padding: .6rem 1.4rem; border-radius: 8px;
      border: 1px solid var(--border); background: transparent;
      color: var(--text-secondary); cursor: pointer; font-family: inherit; font-size: .9rem;
      transition: all .2s;
    }
    .btn-cancel:hover { background: var(--surface-hover); }
    .btn-confirm {
      padding: .6rem 1.4rem; border-radius: 8px;
      border: none; background: var(--danger);
      color: #fff; cursor: pointer; font-family: inherit; font-size: .9rem; font-weight: 600;
      transition: all .2s;
    }
    .btn-confirm:hover { filter: brightness(1.1); }
    @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
    @keyframes slideUp { from { transform: translateY(20px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
  `]
})
export class ConfirmDialogComponent {
  @Input() title = 'Confirmar eliminación';
  @Input() message = '¿Estás seguro de que deseas eliminar este estudiante? Esta acción no se puede deshacer.';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  onConfirm() { this.confirmed.emit(); }
  onCancel() { this.cancelled.emit(); }
}
