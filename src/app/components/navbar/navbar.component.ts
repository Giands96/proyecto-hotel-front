import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav style="background:#1e3a5f;box-shadow:0 2px 8px rgba(0,0,0,0.15); padding:14px 48px">
      <div class="container" style="display:flex;align-items:center;justify-content:space-between">
        <a routerLink="/" style="color:white;font-size:20px;font-weight:700;text-decoration:none">Sistema de Gestión Hotelera</a>
        <div style="display:flex;gap:8px;align-items:center">
          <ng-container *ngIf="!auth.isLoggedIn()">
            <a routerLink="/" routerLinkActive="active-link"
               style="color:#93c5fd;text-decoration:none;padding:8px 14px;border-radius:6px;font-size:14px">
              Inicio
            </a>
            <a routerLink="/login" routerLinkActive="active-link"
               style="color:#93c5fd;text-decoration:none;padding:8px 14px;border-radius:6px;font-size:14px">
              Iniciar Sesión
            </a>
          </ng-container>
          <ng-container *ngIf="auth.isLoggedIn()">
            <a routerLink="/" routerLinkActive="active-link"
               style="color:#93c5fd;text-decoration:none;padding:8px 14px;border-radius:6px;font-size:14px">
              Inicio
            </a>
            <a routerLink="/habitaciones" routerLinkActive="active-link"
               style="color:#93c5fd;text-decoration:none;padding:8px 14px;border-radius:6px;font-size:14px">
              Habitaciones
            </a>
            <a routerLink="/reservas" routerLinkActive="active-link"
               style="color:#93c5fd;text-decoration:none;padding:8px 14px;border-radius:6px;font-size:14px">
              Reservas
            </a>
            <a routerLink="/facturas" routerLinkActive="active-link"
               style="color:#93c5fd;text-decoration:none;padding:8px 14px;border-radius:6px;font-size:14px"> 
              Facturas
            </a>
            <a routerLink="/admin/habitaciones" routerLinkActive="active-link"
               style="color:#fbbf24;text-decoration:none;padding:8px 14px;border-radius:6px;font-size:14px" *ngIf="auth.isAdmin()">
              Admin Habitaciones
            </a>
            <a routerLink="/admin/usuarios" routerLinkActive="active-link"
               style="color:#fbbf24;text-decoration:none;padding:8px 14px;border-radius:6px;font-size:14px" *ngIf="auth.isAdmin()">
              Listado Usuarios
            </a>
            <a routerLink="/admin/facturacion" routerLinkActive="active-link"
               style="color:#fbbf24;text-decoration:none;padding:8px 14px;border-radius:6px;font-size:14px" *ngIf="auth.isAdmin()">
              Admin Facturación
            </a>
            <span style="color:#93c5fd;font-size:13px;margin-left:8px">{{ auth.getUsername() }} ({{ auth.getRol() }})</span>
            <button (click)="auth.logout()" class="btn"
                    style="background:#dc2626;color:white;font-size:13px;padding:7px 14px">
              Salir
            </button>
          </ng-container>
        </div>
      </div>
    </nav>
  `,
  styles: ['.active-link { color: white !important; background: rgba(255,255,255,0.1); }']
})
export class NavbarComponent {
  constructor(public auth: AuthService) {}
}
