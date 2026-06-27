import { Routes } from "@angular/router";
import { authGuard } from "./guards/auth.guard";
import { adminGuard } from "./guards/admin.guard";

export const routes: Routes = [
  {
    path: "",
    loadComponent: () =>
      import("./components/inicio/inicio.component").then(
        (m) => m.InicioComponent,
      ),
  },
  {
    path: "login",
    loadComponent: () =>
      import("./components/login/login.component").then(
        (m) => m.LoginComponent,
      ),
  },
  {
    path: "register",
    loadComponent: () =>
      import("./components/register/register.component").then(
        (m) => m.RegisterComponent,
      ),
  },
  {
    path: "habitaciones",
    loadComponent: () =>
      import("./components/habitaciones/habitaciones.component").then(
        (m) => m.HabitacionesComponent,
      ),
    canActivate: [authGuard],
  },
  {
    path: "habitaciones/:id",
    loadComponent: () =>
      import("./components/habitacion-detalle/habitacion-detalle.component").then(
        (m) => m.HabitacionDetalleComponent,
      ),
    canActivate: [authGuard],
  },
  {
    path: "reservas",
    loadComponent: () =>
      import("./components/reservas/reservas.component").then(
        (m) => m.ReservasComponent,
      ),
    canActivate: [authGuard],
  },
  {
    path: "facturas",
    loadComponent: () =>
      import("./components/facturas/facturas.component").then(
        (m) => m.FacturasComponent,
      ),
    canActivate: [authGuard],
  },
  {
    path: "admin/habitaciones",
    loadComponent: () =>
      import("./components/habitaciones/habitaciones.component").then(
        (m) => m.HabitacionesComponent,
      ),
    canActivate: [authGuard, adminGuard],
  },
  {
    path: "admin/usuarios",
    loadComponent: () =>
      import("./components/admin-usuarios/admin-usuarios.component").then(
        (m) => m.AdminUsuariosComponent,
      ),
    canActivate: [authGuard, adminGuard],
  },
  {
    path: "admin/facturacion",
    loadComponent: () =>
      import("./components/admin-facturacion/admin-facturacion.component").then(
        (m) => m.AdminFacturacionComponent,
      ),
    canActivate: [authGuard, adminGuard],
  },
  { path: "**", redirectTo: "" },
];
