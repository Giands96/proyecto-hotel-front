import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { RegisterRequest } from '../../models/models';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="max-width:420px;margin:80px auto">
      <div class="card">
        <h2 style="margin-bottom:24px;font-size:22px;color:#1e3a5f">Crear Cuenta</h2>
        <div class="alert alert-success" *ngIf="exito">
          Registro exitoso. Redirigiendo al login...
        </div>
        <div class="alert alert-error" *ngIf="error">{{ error }}</div>
        <div class="form-group">
          <label>Usuario</label>
          <input [(ngModel)]="form.username" placeholder="usuario" />
        </div>
        <div class="form-group">
          <label>Email</label>
          <input type="email" [(ngModel)]="form.email" placeholder="correo@ejemplo.com" />
        </div>
        <div class="form-group">
          <label>Contraseña</label>
          <input type="password" [(ngModel)]="form.password" placeholder="&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;" />
        </div>
        <div class="form-group">
          <label>Rol</label>
          <select [(ngModel)]="form.rol">
            <option value="CLIENTE">Cliente</option>
            <option value="ADMIN">Administrador</option>
          </select>
        </div>
        <button class="btn btn-primary" style="width:100%" (click)="onSubmit()" [disabled]="loading">
          {{ loading ? 'Registrando...' : 'Crear Cuenta' }}
        </button>
        <p style="margin-top:16px;font-size:13px;color:#6b7280;text-align-center">
          ¿Ya tienes cuenta? <a routerLink="/login" style="color:#2563eb">Inicia sesión</a>
        </p>
      </div>
    </div>
  `
})
export class RegisterComponent {
  form: RegisterRequest = { username: '', password: '', email: '', rol: 'CLIENTE' };
  error = '';
  exito = false;
  loading = false;

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit() {
    this.loading = true;
    this.error = '';
    this.authService.register(this.form).subscribe({
      next: () => {
        this.exito = true;
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (err) => {
        this.error = err.error?.message || 'Error al registrar';
        this.loading = false;
      }
    });
  }
}
