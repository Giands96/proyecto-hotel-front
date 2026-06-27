import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService, User } from '../../services/user.service';
import { obtenerMensajeError } from '../../utils/error-handler';

@Component({
  selector: 'app-admin-usuarios',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="padding: 0 48px;">
      <h1 style="margin-bottom:24px;color:#1e3a5f">Listado de Usuarios</h1>

      <div *ngIf="!usuarios.length" class="alert alert-error">
        No hay usuarios registrados
      </div>

      <div style="overflow-x:auto" *ngIf="usuarios.length">
        <table>
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Email</th>
              <th>Rol</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let u of usuarios">
              <td><strong>{{ u.username }}</strong></td>
              <td>{{ u.email }}</td>
              <td>
                <span class="badge" [ngClass]="{
                  'badge-success': u.rol === 'ADMIN',
                  'badge-warning': u.rol === 'CLIENTE'
                }">{{ u.rol }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class AdminUsuariosComponent implements OnInit {
  usuarios: User[] = [];

  constructor(private userService: UserService) {}

  ngOnInit() {
    this.userService.listarTodos().subscribe({
      next: (data) => { this.usuarios = data; },
      error: (e) => { alert(obtenerMensajeError(e)); }
    });
  }
}
