import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { Factura } from "../models/models";

@Injectable({ providedIn: "root" })
export class FacturacionService {
  private apiUrl = "http://localhost:8080/api/facturacion";
  constructor(private http: HttpClient) {}

  generar(reservaId: number): Observable<Factura> {
    return this.http.post<Factura>(`${this.apiUrl}/generar/${reservaId}`, {});
  }
  listarTodas(): Observable<Factura[]> {
    return this.http.get<Factura[]>(this.apiUrl);
  }
  misFacturas(): Observable<Factura[]> {
    return this.http.get<Factura[]>(`${this.apiUrl}/mis-facturas`);
  }
  buscarPorReserva(reservaId: number): Observable<Factura> {
    return this.http.get<Factura>(`${this.apiUrl}/reserva/${reservaId}`);
  }
  cobrar(id: number): Observable<Factura> {
    return this.http.patch<Factura>(`${this.apiUrl}/${id}/cobrar`, {});
  }
  cancelar(id: number): Observable<Factura> {
    return this.http.patch<Factura>(`${this.apiUrl}/${id}/cancelar`, {});
  }
}
