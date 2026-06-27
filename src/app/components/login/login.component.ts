import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoginRequest } from '../../models/models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div style="max-width:420px;margin:80px auto">
      <div class="card">
        <h2 style="margin-bottom:24px;font-size:22px;color:#1e3a5f">Iniciar Sesión</h2>
        <div class="alert alert-error" *ngIf="error">{{ error }}</div>
        <div class="form-group">
          <label>Usuario</label>
          <input [(ngModel)]="form.username" placeholder="admin" />
        </div>
        <div class="form-group">
          <label>Contraseña</label>
          <input type="password" [(ngModel)]="form.password" placeholder="••••••••" />
        </div>
        <button class="btn btn-primary" style="width:100%" (click)="login()" [disabled]="loading">
          {{ loading ? 'Ingresando...' : 'Ingresar' }}
        </button>
        <p style="margin-top:16px;font-size:13px;color:#6b7280;text-align:center">
          Demo: usuario <strong>admin</strong> / contraseña <strong>admin123</strong>
        </p>
        <p style="margin-top:8px;font-size:13px;color:#6b7280;text-align:center">
          ¿No tienes cuenta? <a routerLink="/register" style="color:#2563eb">Regístrate</a>
        </p>
      </div>
    </div>
  `
})
export class LoginComponent {
  form: LoginRequest = { username: '', password: '' };
  error = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router) {}

  login() {
    this.loading = true;
    this.error = '';
    this.authService.login(this.form).subscribe({
      next: () => this.router.navigate(['/habitaciones']),
      error: () => { this.error = 'Credenciales incorrectas'; this.loading = false; }
    });
  }
}
