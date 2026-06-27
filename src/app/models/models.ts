export interface LoginRequest { username: string; password: string; }
export interface RegisterRequest { username: string; password: string; email: string; rol: 'ADMIN' | 'CLIENTE'; }
export interface AuthResponse { token: string; username: string; rol: 'ADMIN' | 'CLIENTE'; }
export interface Habitacion {
  id?: number; numero: string; tipo: string;
  precioPorNoche: number; capacidad: number;
  descripcion?: string; disponible?: boolean;
}
export interface ReservaRequest {
  habitacionId: number; clienteUsername: string;
  fechaIngreso: string; fechaSalida: string;
}
export interface Reserva {
  id?: number; habitacionId: number; clienteUsername: string;
  fechaIngreso: string; fechaSalida: string;
  precioTotal: number; estado: string; createdAt?: string;
}
export interface Factura {
  id?: number; reservaId: number; clienteUsername: string;
  subtotal: number; igv: number; total: number;
  estado: string; fechaEmision?: string;
}
