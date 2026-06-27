import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HabitacionService } from '../../services/habitacion.service';
import { ReservaService } from '../../services/reserva.service';
import { AuthService } from '../../services/auth.service';
import { Habitacion, Reserva, ReservaRequest } from '../../models/models';
import { FormsModule } from '@angular/forms';
import { obtenerMensajeError } from '../../utils/error-handler';

@Component({
  selector: 'app-habitacion-detalle',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div style="max-width:720px;margin:0 auto">
      <a routerLink="/habitaciones" style="color:#2563eb;text-decoration:none;font-size:14px">&larr; Volver</a>

      <div class="card" style="margin-top:16px" *ngIf="habitacion">
        <div style="background:#1e3a5f;border-radius:8px;padding:40px;margin-bottom:24px;text-align:center">
          <h2 style="color:white;margin-bottom:4px;font-size:28px">{{ habitacion.numero }}</h2>
          <p style="color:#93c5fd;font-size:14px">{{ habitacion.tipo }}</p>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:24px">
          <div>
            <p style="color:#6b7280;font-size:13px">Precio por noche</p>
            <p style="color:#2563eb;font-size:28px;font-weight:700">S/. {{ habitacion.precioPorNoche }}</p>
          </div>
          <div>
            <p style="color:#6b7280;font-size:13px">Capacidad</p>
            <p style="color:#1e3a5f;font-size:20px;font-weight:600">{{ habitacion.capacidad }} personas</p>
          </div>
        </div>

        <div style="margin-bottom:24px">
          <p style="color:#6b7280;font-size:13px;margin-bottom:8px">Descripci\u00f3n</p>
          <p style="color:#374151;font-size:15px;line-height:1.7">{{ habitacion.descripcion || 'Sin descripci\u00f3n' }}</p>
        </div>

        <span class="badge" [ngClass]="{
          'badge-success': habitacion.disponible && !esReservada,
          'badge-danger': !habitacion.disponible && !esReservada,
          'badge-warning': esReservada
        }" style="font-size:14px;padding:6px 14px">
          {{ esReservada ? 'RESERVADA' : (habitacion.disponible ? 'Disponible' : 'No disponible') }}
        </span>

        <ng-container *ngIf="esReservada && miReserva; else btnReservar">
          <button class="btn" style="width:100%;margin-top:24px;padding:14px;font-size:16px;background:#f59e0b;color:white"
                  (click)="abrirEditarReserva()">
            Editar reserva
          </button>
        </ng-container>
        <ng-template #btnReservar>
          <button class="btn btn-primary" style="width:100%;margin-top:24px;padding:14px;font-size:16px"
                  (click)="abrirReserva()" [disabled]="!habitacion.disponible">
            Reservar Ahora
          </button>
        </ng-template>
      </div>

      <div *ngIf="formularioAbierto" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000">
        <div class="card" style="max-width:420px;padding:32px">
          <h2 style="margin-bottom:20px;color:#1e3a5f">Reservar {{ habitacion?.numero }}</h2>
          <div class="form-group">
            <label>Fecha de Ingreso</label>
            <input type="date" [(ngModel)]="reserva.fechaIngreso" />
          </div>
          <div class="form-group">
            <label>Fecha de Salida</label>
            <input type="date" [(ngModel)]="reserva.fechaSalida" />
          </div>
          <div style="display:flex;gap:12px">
            <button class="btn btn-primary" style="flex:1" (click)="confirmarReserva()" [disabled]="enviando">
              {{ enviando ? 'Reservando...' : 'Confirmar' }}
            </button>
            <button class="btn" style="flex:1;background:#e5e7eb;color:#374151" (click)="cerrarFormulario()">
              Cancelar
            </button>
          </div>
        </div>
      </div>

      <!-- Modal Editar Reserva -->
      <div *ngIf="editFormularioAbierto" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000">
        <div class="card" style="max-width:420px;padding:32px">
          <h2 style="margin-bottom:20px;color:#1e3a5f">Editar Reserva - {{ habitacion?.numero }}</h2>
          <p style="font-size:13px;color:#6b7280;margin-bottom:16px">Modifica las fechas si el cliente sali\u00f3 antes o aument\u00f3 el tiempo de estad\u00eda.</p>
          <div class="form-group">
            <label>Fecha de Ingreso</label>
            <input type="date" [(ngModel)]="editReserva.fechaIngreso" />
          </div>
          <div class="form-group">
            <label>Fecha de Salida</label>
            <input type="date" [(ngModel)]="editReserva.fechaSalida" />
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
    </div>
  `
})
export class HabitacionDetalleComponent implements OnInit {
  habitacion: Habitacion | null = null;
  esReservada = false;
  miReserva: Reserva | null = null;

  formularioAbierto = false;
  reserva: ReservaRequest = { habitacionId: 0, clienteUsername: '', fechaIngreso: '', fechaSalida: '' };
  enviando = false;

  editFormularioAbierto = false;
  editReserva: ReservaRequest = { habitacionId: 0, clienteUsername: '', fechaIngreso: '', fechaSalida: '' };
  editEnviando = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private habitacionService: HabitacionService,
    private reservaService: ReservaService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = Number(idParam);
    if (!idParam || isNaN(id)) {
      this.router.navigate(['/habitaciones']);
      return;
    }
    this.habitacionService.getById(id).subscribe({
      next: (data) => {
        this.habitacion = data;
        this.verificarReserva();
      },
      error: (e) => { alert(obtenerMensajeError(e)); this.router.navigate(['/habitaciones']); }
    });
  }

  verificarReserva() {
    if (!this.habitacion?.id) return;
    const currentUser = this.authService.getUsername();
    this.reservaService.listarActivas().subscribe({
      next: (data) => {
        for (const r of data) {
          if (r.habitacionId === this.habitacion!.id) {
            this.esReservada = true;
            if (r.clienteUsername === currentUser) {
              this.miReserva = r;
            }
            break;
          }
        }
      }
    });
  }

  abrirReserva() {
    this.formularioAbierto = true;
    this.reserva = {
      habitacionId: this.habitacion!.id || 0,
      clienteUsername: this.authService.getUsername() || '',
      fechaIngreso: '',
      fechaSalida: ''
    };
  }

  cerrarFormulario() {
    this.formularioAbierto = false;
  }

  confirmarReserva() {
    if (!this.reserva.fechaIngreso || !this.reserva.fechaSalida) {
      alert('Por favor selecciona ambas fechas');
      return;
    }
    this.enviando = true;
    this.reservaService.crear(this.reserva).subscribe({
      next: () => {
        alert('Reserva creada exitosamente');
        this.cerrarFormulario();
      },
      error: (e) => { alert(obtenerMensajeError(e)); this.enviando = false; }
    });
  }

  abrirEditarReserva() {
    if (!this.miReserva) return;
    this.editReserva = {
      habitacionId: this.habitacion!.id || 0,
      clienteUsername: this.authService.getUsername() || '',
      fechaIngreso: this.miReserva.fechaIngreso,
      fechaSalida: this.miReserva.fechaSalida
    };
    this.editFormularioAbierto = true;
  }

  confirmarEditarReserva() {
    if (!this.editReserva.fechaIngreso || !this.editReserva.fechaSalida) {
      alert('Por favor selecciona ambas fechas');
      return;
    }
    if (!this.miReserva?.id) return;
    this.editEnviando = true;
    this.reservaService.actualizarFechas(this.miReserva.id, this.editReserva).subscribe({
      next: () => {
        alert('Reserva actualizada exitosamente');
        this.cerrarEditFormulario();
      },
      error: (e) => { alert(obtenerMensajeError(e)); this.editEnviando = false; }
    });
  }

  cerrarEditFormulario() {
    this.editFormularioAbierto = false;
    this.editReserva = { habitacionId: 0, clienteUsername: '', fechaIngreso: '', fechaSalida: '' };
  }
}
