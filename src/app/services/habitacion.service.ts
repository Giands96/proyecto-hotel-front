import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { Habitacion } from "../models/models";

@Injectable({ providedIn: "root" })
export class HabitacionService {
  private apiUrl = "http://localhost:8080/api/habitaciones";
  constructor(private http: HttpClient) {}

  listarTodas(): Observable<Habitacion[]> {
    return this.http.get<Habitacion[]>(this.apiUrl);
  }
  listarDisponibles(): Observable<Habitacion[]> {
    return this.http.get<Habitacion[]>(`${this.apiUrl}/disponibles`);
  }
  getById(id: number): Observable<Habitacion> {
    return this.http.get<Habitacion>(`${this.apiUrl}/${id}`);
  }
  crear(h: Habitacion): Observable<Habitacion> {
    return this.http.post<Habitacion>(this.apiUrl, h);
  }
  actualizar(id: number, h: Habitacion): Observable<Habitacion> {
    return this.http.put<Habitacion>(`${this.apiUrl}/${id}`, h);
  }
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
  toggleDisponibilidad(
    id: number,
    disponible: boolean,
  ): Observable<Habitacion> {
    return this.http.patch<Habitacion>(
      `${this.apiUrl}/${id}/disponibilidad?disponible=${disponible}`,
      {},
    );
  }
}
