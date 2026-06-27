import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Habitacion } from '../../models/models';

@Component({
  selector: 'app-habitacion-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000">
      <div class="card" style="max-width:480px;padding:32px;width:90%">
        <h2 style="margin-bottom:20px;color:#1e3a5f">{{ editando ? 'Editar' : 'Nueva' }} Habitaci\u00f3n</h2>

        <div class="form-group">
          <label>N\u00famero</label>
          <input [(ngModel)]="form.numero" placeholder="Ej: 101" />
        </div>

        <div class="form-group">
          <label>Tipo</label>
          <select [(ngModel)]="form.tipo">
            <option value="SIMPLE">Simple</option>
            <option value="DOBLE">Doble</option>
            <option value="SUITE">Suite</option>
          </select>
        </div>

        <div class="form-group">
          <label>Precio por noche (S/.)</label>
          <input type="number" [(ngModel)]="form.precioPorNoche" placeholder="150" />
        </div>

        <div class="form-group">
          <label>Capacidad (personas)</label>
          <input type="number" [(ngModel)]="form.capacidad" placeholder="2" />
        </div>

        <div class="form-group">
          <label>Descripci\u00f3n</label>
          <textarea [(ngModel)]="form.descripcion" rows="3" style="width:100%;padding:10px 14px;border:1px solid #d1d5db;border-radius:8px;font-size:14px;font-family:inherit" placeholder="Descripci\u00f3n de la habitaci\u00f3n"></textarea>
        </div>

        <div class="form-group">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
            <input type="checkbox" [(ngModel)]="form.disponible" style="width:auto" />
            Disponible
          </label>
        </div>

        <div style="display:flex;gap:12px">
          <button class="btn btn-primary" style="flex:1" (click)="guardar()" [disabled]="enviando">
            {{ enviando ? 'Guardando...' : 'Guardar' }}
          </button>
          <button class="btn" style="flex:1;background:#e5e7eb;color:#374151" (click)="cancelar.emit()">
            Cancelar
          </button>
        </div>
      </div>
    </div>
  `
})
export class HabitacionFormComponent implements OnInit {
  @Input() habitacion: Habitacion | null = null;
  @Output() guardarEvent = new EventEmitter<Habitacion>();
  @Output() cancelar = new EventEmitter<void>();

  form: Habitacion = { numero: '', tipo: 'SIMPLE', precioPorNoche: 0, capacidad: 2, descripcion: '', disponible: true };
  editando = false;
  enviando = false;

  ngOnInit() {
    if (this.habitacion) {
      this.editando = true;
      this.form = { ...this.habitacion };
    }
  }

  guardar() {
    if (!this.form.numero || !this.form.precioPorNoche || !this.form.capacidad) {
      alert('Completa todos los campos obligatorios');
      return;
    }
    this.enviando = true;
    this.guardarEvent.emit(this.form);
  }

  cerrarEnviando() {
    this.enviando = false;
  }
}
