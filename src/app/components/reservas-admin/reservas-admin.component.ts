import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReservaService } from '../../services/reserva.service';
import { FacturacionService } from '../../services/facturacion.service';
import { Reserva, ReservaRequest } from '../../models/models';
import { obtenerMensajeError } from '../../utils/error-handler';

@Component({
  selector: 'app-reservas-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="padding:0 48px;">
      <h1 style="margin-bottom:24px;color:#1e3a5f">Todas las Reservas</h1>

      <div *ngIf="!reservas.length" class="alert alert-error">
        No hay reservas registradas
      </div>

      <div style="overflow-x:auto">
        <table *ngIf="reservas.length">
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
                          (click)="abrirEditar(r)" *ngIf="r.estado === 'CONFIRMADA'">
                    Editar
                  </button>
                  <button class="btn btn-success" style="padding:6px 12px;font-size:12px"
                          (click)="generarFactura(r.id!)" *ngIf="r.estado === 'CONFIRMADA'">
                    Facturar
                  </button>
                  <button class="btn btn-danger" style="padding:6px 12px;font-size:12px"
                          (click)="cancelarReserva(r)" *ngIf="r.estado === 'CONFIRMADA'">
                    Cancelar
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Modal Editar Reserva -->
      <div *ngIf="editFormularioAbierto" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000">
        <div class="card" style="max-width:420px;padding:32px">
          <h2 style="margin-bottom:20px;color:#1e3a5f">Editar Reserva #{{ reservaEditando?.id }}</h2>
          <p style="font-size:13px;color:#6b7280;margin-bottom:16px">Modifica las fechas si el cliente salió antes o aumentó el tiempo de estad\u00eda.</p>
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
export class ReservasAdminComponent implements OnInit {
  reservas: Reserva[] = [];

  editFormularioAbierto = false;
  reservaEditando: Reserva | null = null;
  editReserva: ReservaRequest = { habitacionId: 0, clienteUsername: '', fechaIngreso: '', fechaSalida: '' };
  editEnviando = false;

  constructor(
    private reservaService: ReservaService,
    private facturacionService: FacturacionService
  ) {}

  ngOnInit() {
    this.cargarReservas();
  }

  cargarReservas() {
    this.reservaService.listarTodas().subscribe({
      next: (data) => { this.reservas = data; },
      error: (e) => { alert(obtenerMensajeError(e)); }
    });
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
        alert('Factura generada exitosamente');
        this.cargarReservas();
      },
      error: (e) => alert(obtenerMensajeError(e))
    });
  }

  cancelarReserva(r: Reserva) {
    if (!confirm(`\u00bfCancelar reserva #${r.id} de ${r.clienteUsername}?`)) return;
    this.reservaService.cancelar(r.id!).subscribe({
      next: () => {
        alert('Reserva cancelada');
        this.cargarReservas();
      },
      error: (e) => alert(obtenerMensajeError(e))
    });
  }
}
