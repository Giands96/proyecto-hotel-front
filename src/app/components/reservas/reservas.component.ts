import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReservaService } from '../../services/reserva.service';
import { FacturacionService } from '../../services/facturacion.service';
import { AuthService } from '../../services/auth.service';
import { Reserva, ReservaRequest } from '../../models/models';
import { obtenerMensajeError } from '../../utils/error-handler';

@Component({
  selector: 'app-reservas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="padding:0 48px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:12px">
        <h1 style="color:#1e3a5f;margin:0">{{ esAdmin ? 'Todas las Reservas' : 'Mis Reservas' }}</h1>
        <div *ngIf="esAdmin" style="display:flex;gap:8px">
          <button class="btn" [ngStyle]="{'background': filtro === 'todas' ? '#2563eb' : '#e5e7eb', 'color': filtro === 'todas' ? 'white' : '#374151'}" (click)="cambiarFiltro('todas')">
            Todas
          </button>
          <button class="btn" [ngStyle]="{'background': filtro === 'activas' ? '#2563eb' : '#e5e7eb', 'color': filtro === 'activas' ? 'white' : '#374151'}" (click)="cambiarFiltro('activas')">
            Activas
          </button>
        </div>
      </div>

      <div *ngIf="!reservas.length" class="alert alert-error">
        {{ esAdmin ? 'No hay reservas registradas' : 'No tienes reservas registradas' }}
      </div>

      <ng-container *ngIf="esAdmin; else clienteVista">
        <div style="overflow-x:auto" *ngIf="reservas.length">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Cliente</th>
                <th>Habitación</th>
                <th>Ingreso</th>
                <th>Salida</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let r of reservas">
                <td>{{ r.id }}</td>
                <td>{{ r.clienteUsername }}</td>
                <td>{{ r.habitacionId }}</td>
                <td>{{ r.fechaIngreso }}</td>
                <td>{{ r.fechaSalida }}</td>
                <td><strong>S/. {{ r.precioTotal }}</strong></td>
                <td>
                  <span class="badge" [ngClass]="{
                    'badge-success': r.estado === 'CONFIRMADA',
                    'badge-warning': r.estado === 'PENDIENTE',
                    'badge-danger': r.estado === 'CANCELADA'
                  }">{{ r.estado }}</span>
                </td>
                <td>
                  <div style="display:flex;gap:6px;flex-wrap:wrap">
                    <button class="btn" style="background:#f59e0b;color:white;padding:6px 12px;font-size:12px"
                            (click)="abrirEditar(r)" *ngIf="r.estado === 'CONFIRMADA'">Editar</button>
                    <button class="btn btn-success" style="padding:6px 12px;font-size:12px"
                            (click)="generarFactura(r.id!)" *ngIf="r.estado === 'CONFIRMADA'">Facturar</button>
                    <button class="btn btn-danger" style="padding:6px 12px;font-size:12px"
                            (click)="cancelarReserva(r.id!)" *ngIf="r.estado === 'CONFIRMADA'">Cancelar</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </ng-container>

      <ng-template #clienteVista>
        <div *ngFor="let r of reservas" class="card">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:16px">
            <div>
              <p style="color:#6b7280;font-size:13px">Habitación ID</p>
              <p style="color:#1e3a5f;font-weight:600">{{ r.habitacionId }}</p>
            </div>
            <div>
              <p style="color:#6b7280;font-size:13px">Precio Total</p>
              <p style="color:#2563eb;font-weight:600;font-size:18px">S/. {{ r.precioTotal }}</p>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:16px">
            <div>
              <p style="color:#6b7280;font-size:13px">Ingreso</p>
              <p style="color:#1e3a5f">{{ r.fechaIngreso }}</p>
            </div>
            <div>
              <p style="color:#6b7280;font-size:13px">Salida</p>
              <p style="color:#1e3a5f">{{ r.fechaSalida }}</p>
            </div>
          </div>
          <div style="display:flex;gap:12px;align-items:center">
            <span class="badge" [ngClass]="{
              'badge-success': r.estado === 'CONFIRMADA',
              'badge-warning': r.estado === 'PENDIENTE',
              'badge-danger': r.estado === 'CANCELADA'
            }">{{ r.estado }}</span>
            <button class="btn" style="background:#f59e0b;color:white;padding:6px 14px;font-size:13px"
                    (click)="abrirEditar(r)" *ngIf="r.estado === 'CONFIRMADA'">Editar</button>
            <button class="btn btn-success" style="padding:6px 14px;font-size:13px"
                    (click)="generarFactura(r.id!)" *ngIf="r.estado === 'CONFIRMADA'">Facturar</button>
            <button class="btn btn-danger" style="padding:6px 14px;font-size:13px"
                    (click)="cancelarReserva(r.id!)" *ngIf="r.estado === 'CONFIRMADA'">Cancelar</button>
          </div>
        </div>
      </ng-template>

      <!-- Modal Editar Reserva -->
      <div *ngIf="editFormularioAbierto" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000">
        <div class="card" style="max-width:420px;padding:32px">
          <h2 style="margin-bottom:20px;color:#1e3a5f">Editar Reserva #{{ reservaEditando?.id }}</h2>
          <p style="font-size:13px;color:#6b7280;margin-bottom:16px">Modifica las fechas si deseas ajustar el tiempo de estad\u00eda.</p>
          <div class="form-group">
            <label>Fecha de Ingreso</label>
            <input type="date" [(ngModel)]="editReserva.fechaIngreso" />
          </div>
          <div class="form-group">
            <label>Fecha de Salida</label>
            <input type="date" [(ngModel)]="editReserva.fechaSalida" />
          </div>
          <div style="display:flex;gap:12px">
            <button class="btn" style="flex:1;background:#f59e0b;color:white" (click)="confirmarEditar()" [disabled]="editEnviando">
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
export class ReservasComponent implements OnInit {
  reservas: Reserva[] = [];
  esAdmin = false;
  filtro: 'todas' | 'activas' = 'todas';

  editFormularioAbierto = false;
  reservaEditando: Reserva | null = null;
  editReserva: ReservaRequest = { habitacionId: 0, clienteUsername: '', fechaIngreso: '', fechaSalida: '' };
  editEnviando = false;

  constructor(
    private reservaService: ReservaService,
    private facturacionService: FacturacionService,
    private authService: AuthService
  ) {
    this.esAdmin = this.authService.isAdmin();
  }

  ngOnInit() {
    this.cargarReservas();
  }

  cambiarFiltro(f: 'todas' | 'activas') {
    this.filtro = f;
    this.cargarReservas();
  }

  cargarReservas() {
    if (this.esAdmin) {
      const obs = this.filtro === 'activas'
        ? this.reservaService.listarActivas()
        : this.reservaService.listarTodas();
      obs.subscribe({
        next: (data) => { this.reservas = data; },
        error: (e) => { alert(obtenerMensajeError(e)); }
      });
    } else {
      const username = this.authService.getUsername();
      if (username) {
        this.reservaService.listarPorCliente(username).subscribe({
          next: (data) => { this.reservas = data; },
          error: (e) => { alert(obtenerMensajeError(e)); }
        });
      }
    }
  }

  abrirEditar(r: Reserva) {
    this.reservaEditando = r;
    this.editReserva = {
      habitacionId: r.habitacionId,
      clienteUsername: r.clienteUsername,
      fechaIngreso: r.fechaIngreso,
      fechaSalida: r.fechaSalida
    };
    this.editFormularioAbierto = true;
  }

  confirmarEditar() {
    if (!this.editReserva.fechaIngreso || !this.editReserva.fechaSalida) {
      alert('Por favor selecciona ambas fechas');
      return;
    }
    if (!this.reservaEditando?.id) return;
    this.editEnviando = true;
    this.reservaService.actualizarFechas(this.reservaEditando.id, this.editReserva).subscribe({
      next: () => {
        alert('Reserva actualizada');
        this.cerrarEditFormulario();
        this.cargarReservas();
      },
      error: (e) => { alert(obtenerMensajeError(e)); this.editEnviando = false; }
    });
  }

  cerrarEditFormulario() {
    this.editFormularioAbierto = false;
    this.reservaEditando = null;
    this.editReserva = { habitacionId: 0, clienteUsername: '', fechaIngreso: '', fechaSalida: '' };
  }

  generarFactura(reservaId: number) {
    this.facturacionService.generar(reservaId).subscribe({
      next: () => {
        alert('Factura generada. Ve a Facturación para verla');
        this.cargarReservas();
      },
      error: (e) => alert(obtenerMensajeError(e))
    });
  }

  cancelarReserva(reservaId: number) {
    if (confirm('\u00bfDeseas cancelar esta reserva?')) {
      this.reservaService.cancelar(reservaId).subscribe({
        next: () => {
          alert('Reserva cancelada');
          this.cargarReservas();
        },
        error: (e) => alert(obtenerMensajeError(e))
      });
    }
  }
}
