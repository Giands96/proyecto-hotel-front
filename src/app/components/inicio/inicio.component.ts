import { Component } from "@angular/core";
import { RouterLink } from "@angular/router";
import { CommonModule } from "@angular/common";

@Component({
  selector: "app-inicio",
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <div class="hero">
      <div class="container hero-content">
        <h1>Sistema de Gestión Hotelera</h1>
        <p class="hero-subtitle">
          Administra habitaciones, reservas y facturación de manera eficiente.
          Una plataforma integral para la gestión hotelera moderna.
        </p>
        <a routerLink="/login" class="btn btn-primary btn-hero"
          >Iniciar Sesión</a
        >
      </div>
    </div>

    <div class="container seccion-modulos">
      <h2 class="section-title">Módulos Principales</h2>
      <div class="modulos-grid">
        <div class="card modulo-card">
          <div class="modulo-icon">H</div>
          <h3>Habitaciones</h3>
          <p>
            Gestiona la disponibilidad y características de todas las
            habitaciones del hotel.
          </p>
        </div>
        <div class="card modulo-card">
          <div class="modulo-icon">R</div>
          <h3>Reservas</h3>
          <p>
            Administra las reservas de los clientes, consulta fechas y estados
            en tiempo real.
          </p>
        </div>
        <div class="card modulo-card">
          <div class="modulo-icon">F</div>
          <h3>Facturación</h3>
          <p>
            Genera facturas electrónicas, realiza cobros y gestiona pagos
            automatizados.
          </p>
        </div>
        <div class="card modulo-card">
          <div class="modulo-icon">N</div>
          <h3>Notificaciones</h3>
          <p>
            Recibe alertas y notificaciones sobre reservas y cambios en el
            sistema.
          </p>
        </div>
      </div>

      <div class="cta-section">
        <p>¿Listo para gestionar tu hotel?</p>
        <a routerLink="/login" class="btn btn-primary btn-hero"
          >Acceder al Sistema</a
        >
      </div>
    </div>
  `,
  styles: [
    `
      .hero {
        background: linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%);
        color: white;
        padding: 80px 0;
        text-align: center;
        margin-top: -24px;
        width: 100%;
      }
      .hero-content h1 {
        font-size: 36px;
        font-weight: 700;
        margin-bottom: 16px;
      }
      .hero-subtitle {
        font-size: 18px;
        opacity: 0.9;
        max-width: 600px;
        margin: 0 auto 32px;
        line-height: 1.6;
      }
      .btn-hero {
        padding: 14px 40px;
        font-size: 16px;
        display: inline-block;
        text-decoration: none;
      }
      .seccion-modulos {
        padding: 48px 0;
        text-align: center;
      }
      .section-title {
        font-size: 28px;
        color: #1e3a5f;
        margin-bottom: 32px;
      }
      .modulos-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 24px;
        margin-bottom: 48px;
        padding: 0 48px;
      }
      .modulo-card {
        text-align: center;
        padding: 32px 24px;
      }
      .modulo-icon {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        background: linear-gradient(135deg, #1e3a5f, #2563eb);
        color: white;
        font-size: 24px;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 16px;
      }
      .modulo-card h3 {
        font-size: 20px;
        color: #1e3a5f;
        margin-bottom: 12px;
      }
      .modulo-card p {
        color: #6b7280;
        font-size: 14px;
        line-height: 1.6;
      }
      .cta-section {
        padding: 32px 0;
      }
      .cta-section p {
        font-size: 20px;
        color: #1e3a5f;
        margin-bottom: 20px;
        font-weight: 600;
      }
    `,
  ],
})
export class InicioComponent {}
