import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { Reserva, ReservaRequest } from "../models/models";

@Injectable({ providedIn: "root" })
export class ReservaService {
  private apiUrl = "http://localhost:8080/api/reservas";
  constructor(private http: HttpClient) {}

  getById(id: number): Observable<Reserva> {
    return this.http.get<Reserva>(`${this.apiUrl}/${id}`);
  }
  crear(r: ReservaRequest): Observable<Reserva> {
    return this.http.post<Reserva>(this.apiUrl, r);
  }
  listarTodas(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(this.apiUrl);
  }
  listarActivas(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(`${this.apiUrl}/activas`);
  }
  listarPorCliente(username: string): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(`${this.apiUrl}/cliente/${username}`);
  }
  actualizarFechas(id: number, r: ReservaRequest): Observable<Reserva> {
    return this.http.put<Reserva>(`${this.apiUrl}/${id}`, r);
  }
  cancelar(id: number): Observable<Reserva> {
    return this.http.patch<Reserva>(`${this.apiUrl}/${id}/cancelar`, {});
  }
}
