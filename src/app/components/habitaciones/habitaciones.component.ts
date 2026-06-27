import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HabitacionService } from '../../services/habitacion.service';
import { ReservaService } from '../../services/reserva.service';
import { AuthService } from '../../services/auth.service';
import { Habitacion, Reserva, ReservaRequest } from '../../models/models';
import { HabitacionFormComponent } from '../habitacion-form/habitacion-form.component';
import { obtenerMensajeError } from '../../utils/error-handler';

@Component({
  selector: 'app-habitaciones',
  standalone: true,
  imports: [CommonModule, FormsModule, HabitacionFormComponent],
  template: `
    <div style="padding:0 48px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px">
        <h1 style="color:#1e3a5f;margin:0">{{ esAdminView ? 'Administrar Habitaciones' : 'Habitaciones Disponibles' }}</h1>
        <button class="btn btn-primary" *ngIf="esAdminView" (click)="abrirModalCrear()">
          + Nueva Habitaci\u00f3n
        </button>
      </div>

      <div class="alert alert-success" *ngIf="reservaExitosa">
        Reserva creada exitosamente. Redirigiendo...
      </div>

      <div *ngIf="!habitaciones.length" class="alert alert-error">
        No hay habitaciones registradas
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:24px">
        <ng-container *ngFor="let h of habitaciones">
          <ng-container *ngIf="esAdminView; else clientCard">
            <div class="card">
              <div style="margin-bottom:12px">
                <h3 style="color:#1e3a5f;margin-bottom:4px">{{ h.numero }}</h3>
                <p style="color:#6b7280;font-size:13px">{{ h.tipo }}</p>
              </div>
              <p style="color:#374151;font-size:14px;margin-bottom:12px">{{ h.descripcion }}</p>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px">
                <div>
                  <p style="color:#6b7280;font-size:12px">Precio/noche</p>
                  <p style="color:#2563eb;font-weight:600">S/. {{ h.precioPorNoche }}</p>
                </div>
                <div>
                  <p style="color:#6b7280;font-size:12px">Capacidad</p>
                  <p style="color:#2563eb;font-weight:600">{{ h.capacidad }} personas</p>
                </div>
              </div>
              <span class="badge" [ngClass]="{
                'badge-success': h.disponible && !esReservada(h),
                'badge-danger': !h.disponible && !esReservada(h),
                'badge-warning': esReservada(h)
              }">
                {{ esReservada(h) ? 'RESERVADA' : (h.disponible ? 'Disponible' : 'No disponible') }}
              </span>
              <div style="display:flex;gap:8px;margin-top:12px">
                <button class="btn" style="flex:1;background:#f59e0b;color:white;font-size:13px" (click)="abrirModalEditar(h)">
                  Editar
                </button>
                <button class="btn" style="flex:1;background:#dc2626;color:white;font-size:13px" (click)="confirmarEliminar(h)">
                  Eliminar
                </button>
                <button class="btn" [ngStyle]="{'background': esReservada(h) ? '#9ca3af' : (h.disponible ? '#6b7280' : '#16a34a'), 'color': 'white', 'font-size': '13px', 'flex': '1'}"
                        (click)="!esReservada(h) && toggleDisponible(h)">
                  {{ h.disponible ? 'Deshabilitar' : 'Habilitar' }}
                </button>
              </div>
            </div>
          </ng-container>
          <ng-template #clientCard>
            <div class="card" style="cursor:pointer" (click)="irADetalle(h)">
              <div style="margin-bottom:12px">
                <h3 style="color:#1e3a5f;margin-bottom:4px">{{ h.numero }}</h3>
                <p style="color:#6b7280;font-size:13px">{{ h.tipo }}</p>
              </div>
              <p style="color:#374151;font-size:14px;margin-bottom:12px">{{ h.descripcion }}</p>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px">
                <div>
                  <p style="color:#6b7280;font-size:12px">Precio/noche</p>
                  <p style="color:#2563eb;font-weight:600">S/. {{ h.precioPorNoche }}</p>
                </div>
                <div>
                  <p style="color:#6b7280;font-size:12px">Capacidad</p>
                  <p style="color:#2563eb;font-weight:600">{{ h.capacidad }} personas</p>
                </div>
              </div>
              <span class="badge" [ngClass]="{
                'badge-success': h.disponible && !esReservada(h),
                'badge-danger': !h.disponible && !esReservada(h),
                'badge-warning': esReservada(h)
              }">
                {{ esReservada(h) ? 'RESERVADA' : (h.disponible ? 'Disponible' : 'No disponible') }}
              </span>
              <ng-container *ngIf="esReservada(h) && tieneMiReserva(h); else sinReserva">
                <button class="btn" style="width:100%;margin-top:12px;background:#f59e0b;color:white"
                        (click)="$event.stopPropagation(); abrirEditarReserva(h)">
                  Editar reserva
                </button>
              </ng-container>
              <ng-template #sinReserva>
                <button class="btn btn-primary" style="width:100%;margin-top:12px"
                        (click)="$event.stopPropagation(); abrirReserva(h)"
                        [disabled]="!h.disponible || formularioAbierto">
                  Reservar
                </button>
              </ng-template>
            </div>
          </ng-template>
        </ng-container>
      </div>

      <!-- Modal Crear Reserva -->
      <div *ngIf="formularioAbierto" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000">
        <div class="card" style="max-width:420px;padding:32px;max-height:90vh;overflow-y:auto">
          <h2 style="margin-bottom:20px;color:#1e3a5f">Reservar Habitaci\u00f3n {{ habitacionSeleccionada?.numero }}</h2>

          <div class="form-group">
            <label>Fecha de Ingreso</label>
            <input type="date" [(ngModel)]="reserva.fechaIngreso" />
          </div>

          <div class="form-group">
            <label>Fecha de Salida</label>
            <input type="date" [(ngModel)]="reserva.fechaSalida" />
          </div>

          <div *ngIf="precioCalculado > 0" style="background:#f0fdf4;padding:12px;border-radius:8px;margin-bottom:16px">
            <p style="font-size:13px;color:#6b7280">Precio estimado</p>
            <p style="font-size:20px;font-weight:700;color:#16a34a">S/. {{ precioCalculado }}</p>
          </div>

          <div style="display:flex;gap:12px">
            <button class="btn btn-primary" style="flex:1" (click)="confirmarReserva()" [disabled]="enviando">
              {{ enviando ? 'Reservando...' : 'Confirmar Reserva' }}
            </button>
            <button class="btn" style="flex:1;background:#e5e7eb;color:#374151" (click)="cerrarFormulario()">
              Cancelar
            </button>
          </div>
        </div>
      </div>

      <!-- Modal Editar Reserva -->
      <div *ngIf="editFormularioAbierto" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000">
        <div class="card" style="max-width:420px;padding:32px;max-height:90vh;overflow-y:auto">
          <h2 style="margin-bottom:20px;color:#1e3a5f">Editar Reserva - Habitaci\u00f3n {{ habitacionEditReserva?.numero }}</h2>
          <p style="font-size:13px;color:#6b7280;margin-bottom:16px">Modifica las fechas si el cliente sali\u00f3 antes o aument\u00f3 el tiempo de estad\u00eda.</p>

          <div class="form-group">
            <label>Fecha de Ingreso</label>
            <input type="date" [(ngModel)]="editReserva.fechaIngreso" />
          </div>

          <div class="form-group">
            <label>Fecha de Salida</label>
            <input type="date" [(ngModel)]="editReserva.fechaSalida" />
          </div>

          <div *ngIf="editPrecioCalculado > 0" style="background:#f0fdf4;padding:12px;border-radius:8px;margin-bottom:16px">
            <p style="font-size:13px;color:#6b7280">Precio estimado</p>
            <p style="font-size:20px;font-weight:700;color:#16a34a">S/. {{ editPrecioCalculado }}</p>
          </div>

          <div style="display:flex;gap:12px">
            <button class="btn" style="flex:1;background:#f59e0b;color:white" (click)="confirmarEditarReserva()" [disabled]="editEnviando">
              {{ editEnviando ? 'Guardando...' : 'Guardar cambios' }}
            </button>
            <button class="btn" style="flex:1;background:#e5e7eb;color:#374151" (click)="cerrarEditFormulario()">
              Cancelar
            </button>
          </div>
        </div>
      </div>

      <app-habitacion-form *ngIf="formAdminAbierto" [habitacion]="habitacionEditando"
        (guardarEvent)="onGuardarHabitacion($event)" (cancelar)="cerrarFormAdmin()">
      </app-habitacion-form>
    </div>
  `
})
export class HabitacionesComponent implements OnInit {
  habitaciones: Habitacion[] = [];
  reservasActivas: Set<number> = new Set();
  misReservasActivas: Map<number, Reserva> = new Map();

  formularioAbierto = false;
  habitacionSeleccionada: Habitacion | null = null;
  reserva: ReservaRequest = { habitacionId: 0, clienteUsername: '', fechaIngreso: '', fechaSalida: '' };
  precioCalculado = 0;
  enviando = false;
  reservaExitosa = false;

  editFormularioAbierto = false;
  habitacionEditReserva: Habitacion | null = null;
  reservaEditando: Reserva | null = null;
  editReserva: ReservaRequest = { habitacionId: 0, clienteUsername: '', fechaIngreso: '', fechaSalida: '' };
  editPrecioCalculado = 0;
  editEnviando = false;

  formAdminAbierto = false;
  habitacionEditando: Habitacion | null = null;
  esAdminView = false;

  constructor(
    private habitacionService: HabitacionService,
    private reservaService: ReservaService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.esAdminView = this.router.url.startsWith('/admin/');
    this.cargarDatos();
  }

  cargarDatos() {
    this.habitacionService.listarTodas().subscribe({
      next: (data) => {
        this.habitaciones = data;
        this.cargarActivas();
      },
      error: (e) => { alert(obtenerMensajeError(e)); }
    });
  }

  cargarActivas() {
    this.reservaService.listarActivas().subscribe({
      next: (data) => {
        const currentUser = this.authService.getUsername();
        this.reservasActivas = new Set(data.map(r => r.habitacionId));
        this.misReservasActivas = new Map();
        for (const r of data) {
          if (r.clienteUsername === currentUser) {
            this.misReservasActivas.set(r.habitacionId, r);
          }
        }
      },
      error: () => {}
    });
  }

  esReservada(h: Habitacion): boolean {
    return h.id != null && this.reservasActivas.has(h.id);
  }

  tieneMiReserva(h: Habitacion): boolean {
    return h.id != null && this.misReservasActivas.has(h.id);
  }

  irADetalle(h: Habitacion) {
    if (h.id) {
      this.router.navigate(['/habitaciones', h.id]);
    }
  }

  abrirReserva(h: Habitacion) {
    this.habitacionSeleccionada = h;
    this.formularioAbierto = true;
    this.reserva = {
      habitacionId: h.id || 0,
      clienteUsername: this.authService.getUsername() || '',
      fechaIngreso: '',
      fechaSalida: ''
    };
  }

  confirmarReserva() {
    if (!this.reserva.fechaIngreso || !this.reserva.fechaSalida) {
      alert('Por favor selecciona ambas fechas');
      return;
    }
    this.enviando = true;
    this.reservaService.crear(this.reserva).subscribe({
      next: () => {
        this.reservaExitosa = true;
        this.cerrarFormulario();
        setTimeout(() => this.router.navigate(['/reservas']), 2000);
      },
      error: (e) => { alert(obtenerMensajeError(e)); this.enviando = false; }
    });
  }

  cerrarFormulario() {
    this.formularioAbierto = false;
    this.habitacionSeleccionada = null;
    this.reserva = { habitacionId: 0, clienteUsername: '', fechaIngreso: '', fechaSalida: '' };
  }

  abrirEditarReserva(h: Habitacion) {
    const r = this.misReservasActivas.get(h.id!);
    if (!r) return;
    this.habitacionEditReserva = h;
    this.reservaEditando = r;
    this.editReserva = {
      habitacionId: h.id || 0,
      clienteUsername: this.authService.getUsername() || '',
      fechaIngreso: r.fechaIngreso,
      fechaSalida: r.fechaSalida
    };
    this.editFormularioAbierto = true;
  }

  confirmarEditarReserva() {
    if (!this.editReserva.fechaIngreso || !this.editReserva.fechaSalida) {
      alert('Por favor selecciona ambas fechas');
      return;
    }
    if (!this.reservaEditando?.id) return;
    this.editEnviando = true;
    this.reservaService.actualizarFechas(this.reservaEditando.id, this.editReserva).subscribe({
      next: () => {
        this.cerrarEditFormulario();
        this.cargarDatos();
      },
      error: (e) => { alert(obtenerMensajeError(e)); this.editEnviando = false; }
    });
  }

  cerrarEditFormulario() {
    this.editFormularioAbierto = false;
    this.habitacionEditReserva = null;
    this.reservaEditando = null;
    this.editReserva = { habitacionId: 0, clienteUsername: '', fechaIngreso: '', fechaSalida: '' };
  }

  abrirModalCrear() {
    this.habitacionEditando = null;
    this.formAdminAbierto = true;
  }

  abrirModalEditar(h: Habitacion) {
    this.habitacionEditando = h;
    this.formAdminAbierto = true;
  }

  cerrarFormAdmin() {
    this.formAdminAbierto = false;
    this.habitacionEditando = null;
  }

  onGuardarHabitacion(h: Habitacion) {
    if (this.habitacionEditando) {
      this.habitacionService.actualizar(this.habitacionEditando.id!, h).subscribe({
        next: () => { this.cerrarFormAdmin(); this.cargarDatos(); },
        error: (e) => alert(obtenerMensajeError(e))
      });
    } else {
      this.habitacionService.crear(h).subscribe({
        next: () => { this.cerrarFormAdmin(); this.cargarDatos(); },
        error: (e) => alert(obtenerMensajeError(e))
      });
    }
  }

  confirmarEliminar(h: Habitacion) {
    if (confirm(`\u00bfEliminar habitaci\u00f3n ${h.numero}?`)) {
      this.habitacionService.eliminar(h.id!).subscribe({
        next: () => this.cargarDatos(),
        error: (e) => alert(obtenerMensajeError(e))
      });
    }
  }

  toggleDisponible(h: Habitacion) {
    this.habitacionService.toggleDisponibilidad(h.id!, !h.disponible).subscribe({
      next: () => { h.disponible = !h.disponible; },
        error: (e) => alert(obtenerMensajeError(e))
    });
  }
}
