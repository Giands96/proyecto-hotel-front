import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { FacturacionService } from '../../services/facturacion.service';
import { ReservaService } from '../../services/reserva.service';
import { HabitacionService } from '../../services/habitacion.service';
import { Factura, Reserva, Habitacion } from '../../models/models';
import { obtenerMensajeError } from '../../utils/error-handler';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-admin-facturacion',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="padding:0 48px;">
      <h1 style="margin-bottom:24px;color:#1e3a5f">Administrar Facturaci\u00f3n</h1>

      <div class="card" style="margin-bottom:24px">
        <h2 style="font-size:18px;color:#1e3a5f;margin-bottom:16px">Generar Factura</h2>
        <div style="display:flex;gap:12px;align-items:end">
          <div class="form-group" style="flex:1;margin-bottom:0">
            <label>ID de Reserva</label>
            <input type="number" [(ngModel)]="reservaIdGenerar" placeholder="Ingrese el ID de la reserva" />
          </div>
          <button class="btn btn-primary" (click)="generarFactura()" [disabled]="!reservaIdGenerar || generando">
            {{ generando ? 'Generando...' : 'Generar Factura' }}
          </button>
        </div>
        <p style="font-size:13px;color:#6b7280;margin-top:8px">Ingresa el ID de una reserva CONFIRMADA para generar su factura.</p>
      </div>

      <div *ngIf="!facturas.length" class="alert alert-error">
        No hay facturas registradas
      </div>

      <div *ngFor="let f of facturas" class="card">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:16px">
          <div>
            <p style="color:#6b7280;font-size:13px">Factura #</p>
            <p style="color:#1e3a5f;font-weight:600;font-size:18px">{{ f.id }}</p>
          </div>
          <div>
            <p style="color:#6b7280;font-size:13px">Cliente</p>
            <p style="color:#1e3a5f">{{ f.clienteUsername }}</p>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:16px">
          <div>
            <p style="color:#6b7280;font-size:13px">Reserva ID</p>
            <p style="color:#1e3a5f;font-weight:500">{{ f.reservaId }}</p>
          </div>
          <div>
            <p style="color:#6b7280;font-size:13px">Fecha Emisión</p>
            <p style="color:#1e3a5f">{{ f.fechaEmision }}</p>
          </div>
        </div>

        <div style="border-top:1px solid #e5e7eb;padding-top:16px;margin-bottom:16px">
          <table style="width:100%">
            <tr>
              <td style="padding:8px 0">Subtotal</td>
              <td style="text-align:right;color:#1e3a5f;font-weight:600">S/. {{ f.subtotal }}</td>
            </tr>
            <tr>
              <td style="padding:8px 0">IGV (18%)</td>
              <td style="text-align:right;color:#1e3a5f;font-weight:600">S/. {{ f.igv }}</td>
            </tr>
            <tr style="border-top:1px solid #e5e7eb">
              <td style="padding:12px 0;font-weight:700;color:#1e3a5f">TOTAL</td>
              <td style="text-align:right;font-weight:700;color:#2563eb;font-size:16px">S/. {{ f.total }}</td>
            </tr>
          </table>
        </div>

        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
          <span class="badge" [ngClass]="{
            'badge-warning': f.estado === 'PENDIENTE',
            'badge-success': f.estado === 'PAGADA',
            'badge-danger': f.estado === 'CANCELADA'
          }">{{ f.estado }}</span>

          <button class="btn" style="background:#3b82f6;color:white;font-size:13px" (click)="verDetalle(f)">Ver Detalle</button>
          <button class="btn" style="background:#16a34a;color:white;font-size:13px" (click)="imprimirFactura(f)">Descargar PDF</button>
          <button class="btn" style="background:#8b5cf6;color:white;font-size:13px" (click)="cobrarFactura(f)" *ngIf="f.estado === 'PENDIENTE'">Cobrar</button>
          <button class="btn btn-danger" style="padding:6px 14px;font-size:13px" (click)="cancelarFactura(f)" *ngIf="f.estado === 'PENDIENTE'">Cancelar</button>
        </div>
      </div>

      <div *ngIf="facturaDetalle" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000">
        <div class="card" style="max-width:480px;padding:32px;width:90%">
          <h2 style="margin-bottom:20px;color:#1e3a5f">Factura #{{ facturaDetalle.id }}</h2>
          <div style="margin-bottom:16px">
            <p style="color:#6b7280;font-size:13px">Cliente</p>
            <p style="color:#1e3a5f;font-weight:500">{{ facturaDetalle.clienteUsername }}</p>
          </div>
          <div style="margin-bottom:16px">
            <p style="color:#6b7280;font-size:13px">Reserva ID</p>
            <p style="color:#1e3a5f;font-weight:500">{{ facturaDetalle.reservaId }}</p>
          </div>
          <div style="border-top:1px solid #e5e7eb;padding-top:16px">
            <table style="width:100%">
              <tr>
                <td style="padding:8px 0">Subtotal</td>
                <td style="text-align:right;font-weight:600">S/. {{ facturaDetalle.subtotal }}</td>
              </tr>
              <tr>
                <td style="padding:8px 0">IGV (18%)</td>
                <td style="text-align:right;font-weight:600">S/. {{ facturaDetalle.igv }}</td>
              </tr>
              <tr style="border-top:1px solid #e5e7eb">
                <td style="padding:12px 0;font-weight:700;color:#1e3a5f">TOTAL</td>
                <td style="text-align:right;font-weight:700;color:#2563eb;font-size:18px">S/. {{ facturaDetalle.total }}</td>
              </tr>
            </table>
          </div>
          <div style="margin-top:16px">
            <p style="color:#6b7280;font-size:13px">Estado</p>
            <p style="color:#1e3a5f">{{ facturaDetalle.estado }}</p>
          </div>
          <button class="btn btn-primary" style="width:100%;margin-top:20px" (click)="cerrarDetalle()">Cerrar</button>
        </div>
      </div>
    </div>
  `
})
export class AdminFacturacionComponent implements OnInit {
  facturas: Factura[] = [];
  facturaDetalle: Factura | null = null;
  reservaIdGenerar: number | null = null;
  generando = false;

  constructor(
    private facturacionService: FacturacionService,
    private reservaService: ReservaService,
    private habitacionService: HabitacionService
  ) {}

  ngOnInit() { this.cargarFacturas(); }

  cargarFacturas() {
    this.facturacionService.listarTodas().subscribe({
      next: (data) => { this.facturas = data; },
      error: (e) => { alert(obtenerMensajeError(e)); }
    });
  }

  generarFactura() {
    if (!this.reservaIdGenerar) return;
    this.generando = true;
    this.facturacionService.generar(this.reservaIdGenerar).subscribe({
      next: () => {
        alert('Factura generada exitosamente');
        this.reservaIdGenerar = null;
        this.generando = false;
        this.cargarFacturas();
      },
      error: (e) => { alert(obtenerMensajeError(e)); this.generando = false; }
    });
  }

  verDetalle(f: Factura) { this.facturaDetalle = f; }
  cerrarDetalle() { this.facturaDetalle = null; }

  cobrarFactura(f: Factura) {
    if (!confirm(`\u00bfCobrar factura #${f.id} por S/. ${f.total}?`)) return;
    this.facturacionService.cobrar(f.id!).subscribe({
      next: () => { alert('Factura cobrada exitosamente'); this.cargarFacturas(); },
      error: (e) => alert(obtenerMensajeError(e))
    });
  }

  cancelarFactura(f: Factura) {
    if (!confirm(`\u00bfCancelar factura #${f.id}?`)) return;
    this.facturacionService.cancelar(f.id!).subscribe({
      next: () => { alert('Factura cancelada'); this.cargarFacturas(); },
      error: (e) => alert(obtenerMensajeError(e))
    });
  }

  async imprimirFactura(f: Factura) {
    let reserva: Reserva | null = null;
    let habitacion: Habitacion | null = null;
    try {
      reserva = await firstValueFrom(this.reservaService.getById(f.reservaId));
      try { habitacion = await firstValueFrom(this.habitacionService.getById(reserva!.habitacionId)); } catch {}
    } catch {}
    this.generarPDF(f, reserva, habitacion);
  }

  private generarPDF(factura: Factura, reserva: Reserva | null, habitacion: Habitacion | null) {
    const doc = new jsPDF();
    const pw = doc.internal.pageSize.getWidth();
    const primary = [30, 58, 95];
    const accent = [37, 99, 235];
    const gray = [107, 114, 128];

    doc.setFillColor(primary[0], primary[1], primary[2]);
    doc.rect(14, 10, 50, 18, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('HR', 39, 22, { align: 'center' });

    doc.setTextColor(primary[0], primary[1], primary[2]);
    doc.setFontSize(20);
    doc.text('Hotel Reservas', 72, 20);
    doc.setFontSize(8);
    doc.setTextColor(gray[0], gray[1], gray[2]);
    doc.setFont('helvetica', 'normal');
    doc.text('RUC: 20123456789  |  Av. Principal 123  |  Lima - Per\u00fa', 72, 27);

    doc.setDrawColor(200, 200, 200);
    doc.line(14, 33, pw - 14, 33);
    doc.setTextColor(primary[0], primary[1], primary[2]);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('FACTURA ELECTR\u00d3NICA', pw / 2, 44, { align: 'center' });
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(gray[0], gray[1], gray[2]);
    doc.text(`N\u00famero: F001-${String(factura.id).padStart(6, '0')}`, pw / 2, 51, { align: 'center' });
    doc.text(`Fecha de emisión: ${this.formatDate(factura.fechaEmision)}`, pw / 2, 57, { align: 'center' });

    doc.setFillColor(240, 244, 248);
    doc.rect(14, 64, pw - 28, 16, 'F');
    doc.setTextColor(primary[0], primary[1], primary[2]);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('DATOS DEL CLIENTE', 18, 71);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    doc.text(`Cliente: ${factura.clienteUsername}`, 18, 77);

    doc.setTextColor(primary[0], primary[1], primary[2]);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('DETALLE DEL SERVICIO', 14, 92);

    const nights = reserva ? this.diffDays(reserva.fechaIngreso, reserva.fechaSalida) : null;
    const roomNum = habitacion?.numero ?? '-';
    const roomType = habitacion?.tipo ?? '-';

    autoTable(doc, {
      startY: 96,
      head: [['Habitación', 'Tipo', 'Noches', 'Precio/Noche']],
      body: [[roomNum, roomType, nights != null ? String(nights) : '-', habitacion ? `S/. ${habitacion.precioPorNoche.toFixed(2)}` : '-']],
      theme: 'grid',
      headStyles: { fillColor: [primary[0], primary[1], primary[2]], textColor: 255, fontStyle: 'bold', fontSize: 9 },
      bodyStyles: { fontSize: 9, textColor: [60, 60, 60] },
      columnStyles: { 0: { cellWidth: 40 }, 1: { cellWidth: 50 }, 2: { cellWidth: 30, halign: 'center' }, 3: { cellWidth: 45, halign: 'right' } },
      margin: { left: 14, right: 14 }
    });

    let cursorY = (doc as any).lastAutoTable.finalY + 6;
    doc.setFontSize(9);
    doc.setTextColor(gray[0], gray[1], gray[2]);
    doc.setFont('helvetica', 'normal');
    if (reserva) {
      doc.text(`Fecha de ingreso: ${this.formatDate(reserva.fechaIngreso)}`, 14, cursorY);
      doc.text(`Fecha de salida: ${this.formatDate(reserva.fechaSalida)}`, 14, cursorY + 5);
      cursorY += 14;
    } else { cursorY += 4; }

    const totalsX = 120;
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    doc.text('Subtotal:', totalsX, cursorY);
    doc.text(`S/. ${factura.subtotal.toFixed(2)}`, pw - 14, cursorY, { align: 'right' });
    cursorY += 7;
    doc.text('IGV (18%):', totalsX, cursorY);
    doc.text(`S/. ${factura.igv.toFixed(2)}`, pw - 14, cursorY, { align: 'right' });
    cursorY += 5;
    doc.setDrawColor(gray[0], gray[1], gray[2]);
    doc.line(totalsX, cursorY, pw - 14, cursorY);
    cursorY += 6;
    doc.setTextColor(accent[0], accent[1], accent[2]);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('TOTAL:', totalsX, cursorY);
    doc.text(`S/. ${factura.total.toFixed(2)}`, pw - 14, cursorY, { align: 'right' });
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(22, 163, 74);
    doc.text(`Estado: ${factura.estado}`, 14, cursorY);

    const footerY = doc.internal.pageSize.getHeight() - 25;
    doc.setDrawColor(200, 200, 200);
    doc.line(14, footerY, pw - 14, footerY);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(gray[0], gray[1], gray[2]);
    doc.text('\u00a1Gracias por su preferencia!', pw / 2, footerY + 6, { align: 'center' });
    doc.text('Hotel Reservas - Sistema de Gestión Hotelera', pw / 2, footerY + 11, { align: 'center' });

    doc.save(`Factura-${String(factura.id).padStart(6, '0')}.pdf`);
  }

  private formatDate(dateStr?: string): string {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  private diffDays(from: string, to: string): number {
    return Math.max(0, Math.round((new Date(to).getTime() - new Date(from).getTime()) / (1000 * 60 * 60 * 24)));
  }
}
