# Nuevos Cambios - Frontend Hotel Reservas

## Resumen General

Se implementó una reestructuración completa del frontend Angular para reflejar el control por roles (CLIENTE / ADMIN), se agregó una página pública de inicio, se reorganizaron las rutas y se actualizaron los consumos de API según el rol del usuario autenticado.

---

## 1. Página de Inicio Pública (`/`)

**Archivo:** `src/app/components/inicio/inicio.component.ts`

Nuevo componente standalone que muestra:

- **Hero section** con degradado azul, nombre del sistema ("Sistema de Gestión Hotelera") y descripción.
- **Botón "Iniciar Sesión"** que enlaza a `/login`.
- **Sección de Módulos Principales** con 4 tarjetas: Habitaciones, Reservas, Facturación y Notificaciones.
- **CTA final** para acceder al sistema.
- **No requiere autenticación** — es la ruta por defecto (`/`).

---

## 2. Nueva Estructura de Rutas

**Archivo:** `src/app/app.routes.ts`

| Ruta | Componente | Acceso | Descripción |
|------|-----------|--------|-------------|
| `/` | `InicioComponent` | Público | Página de inicio |
| `/login` | `LoginComponent` | Público | Inicio de sesión |
| `/register` | `RegisterComponent` | Público | Registro de usuarios |
| `/habitaciones` | `HabitacionesComponent` | Autenticado | Ver habitaciones (ambos roles) |
| `/habitaciones/:id` | `HabitacionDetalleComponent` | Autenticado | Detalle de habitación |
| `/reservas` | `ReservasComponent` | Autenticado | Cliente: sus reservas / Admin: todas |
| `/facturas` | `FacturasComponent` | Autenticado | Cliente: `mis-facturas` / Admin: `listarTodas` |
| `/admin/habitaciones` | `HabitacionesComponent` | Admin | CRUD de habitaciones |
| `/admin/usuarios` | `AdminUsuariosComponent` | Admin | Lista de usuarios |
| `/admin/facturacion` | `AdminFacturacionComponent` | Admin | Generar, cobrar y cancelar facturas |

### Rutas eliminadas
- `/habitaciones/admin` → reemplazada por `/admin/habitaciones`
- `/reservas/admin` → funcionalidad integrada en `/reservas`
- `/facturacion` → dividida en `/facturas` y `/admin/facturacion`

---

## 3. Navbar con Control por Roles

**Archivo:** `src/app/components/navbar/navbar.component.ts`

### Estado público (sin sesión)
- "Inicio" → `/`
- "Iniciar Sesión" → `/login`

### Estado autenticado
- "Inicio" → `/`
- "Habitaciones" → `/habitaciones`
- "Reservas" → `/reservas`
- "Facturas" → `/facturas`
- **Solo ADMIN:** "Admin Habitaciones", "Admin Usuarios", "Admin Facturación" (en color amarillo)
- Nombre de usuario + rol
- Botón "Salir"

---

## 4. Nuevos Componentes

### FacturasComponent (`/facturas`)
**Archivo:** `src/app/components/facturas/facturas.component.ts`

- Muestra lista de facturas con detalle y descarga de PDF.
- **Cliente:** consume `GET /api/facturacion/mis-facturas` (solo sus facturas).
- **Admin:** consume `GET /api/facturacion` (todas las facturas).
- Sin botones de cobrar/cancelar (esas acciones están en el panel admin).

### AdminFacturacionComponent (`/admin/facturacion`)
**Archivo:** `src/app/components/admin-facturacion/admin-facturacion.component.ts`

- Formulario para generar factura ingresando ID de reserva (`POST /api/facturacion/generar/{reservaId}`).
- Lista todas las facturas con opciones de:
  - Cobrar (`PATCH /api/facturacion/{id}/cobrar`)
  - Cancelar (`PATCH /api/facturacion/{id}/cancelar`)
  - Descargar PDF
  - Ver detalle

### AdminUsuariosComponent (`/admin/usuarios`)
**Archivo:** `src/app/components/admin-usuarios/admin-usuarios.component.ts`

- Tabla con todos los usuarios del sistema.
- Consume `GET /api/users`.
- Muestra ID, username, email y rol (con badges de colores).

---

## 5. Servicios

### UserService (nuevo)
**Archivo:** `src/app/services/user.service.ts`

```typescript
UserService.listarTodos(): Observable<User[]>  // GET /api/users
```

### FacturacionService (modificado)
**Archivo:** `src/app/services/facturacion.service.ts`

Nuevo método agregado:

```typescript
misFacturas(): Observable<Factura[]>  // GET /api/facturacion/mis-facturas
```

---

## 6. Interceptor HTTP (manejo de 401/403)

**Archivo:** `src/app/services/auth.interceptor.ts`

Se agregó manejo global de errores HTTP:

- **401 Unauthorized:** limpia `localStorage` y redirige a `/login`.
- **403 Forbidden:** muestra alerta "No tienes permisos para realizar esta acción".

Solo envía `Authorization: Bearer <JWT>`. No envía headers `X-Gateway-Token`, `X-Auth-Username` ni `X-Auth-Rol`.

---

## 7. ReservasComponent (vista dual por rol)

**Archivo:** `src/app/components/reservas/reservas.component.ts`

- **Cliente:** vista de tarjetas con sus reservas (comportamiento anterior).
- **Admin:** vista de tabla con todas las reservas y filtro "Todas" / "Activas".
  - "Todas" → `GET /api/reservas`
  - "Activas" → `GET /api/reservas/activas`
- Ambos roles pueden editar fechas, facturar y cancelar reservas en estado CONFIRMADA.

---

## 8. HabitacionesComponent (detección de ruta admin)

**Archivo:** `src/app/components/habitaciones/habitaciones.component.ts`

Se actualizó la detección de la vista admin:

```typescript
// Antes:
this.esAdminView = this.router.url === '/habitaciones/admin';

// Después:
this.esAdminView = this.router.url.startsWith('/admin/');
```

Esto permite que funcione correctamente con la nueva ruta `/admin/habitaciones`.

---

## 9. Resumen de Endpoints por Rol

### Cliente
| Método | Endpoint | Uso |
|--------|----------|-----|
| GET | `/api/habitaciones/disponibles` | Ver habitaciones disponibles |
| POST | `/api/reservas` | Crear reserva |
| GET | `/api/reservas/cliente/{username}` | Ver mis reservas |
| PATCH | `/api/reservas/{id}/cancelar` | Cancelar reserva |
| GET | `/api/facturacion/mis-facturas` | Ver mis facturas |

### Admin
| Método | Endpoint | Uso |
|--------|----------|-----|
| POST | `/api/habitaciones` | Crear habitación |
| PUT | `/api/habitaciones/{id}` | Actualizar habitación |
| DELETE | `/api/habitaciones/{id}` | Eliminar habitación |
| GET | `/api/reservas` | Ver todas las reservas |
| GET | `/api/reservas/activas` | Ver reservas activas |
| POST | `/api/facturacion/generar/{reservaId}` | Generar factura |
| PATCH | `/api/facturacion/{id}/cobrar` | Cobrar factura |
| PATCH | `/api/facturacion/{id}/cancelar` | Cancelar factura |
| GET | `/api/facturacion` | Ver todas las facturas |
| GET | `/api/users` | Ver usuarios |

---

## 10. Validaciones de Seguridad

- Sin sesión → solo puede ver `/` y `/login`.
- Rutas privadas sin token → redirige a `/login` (vía `authGuard`).
- Cliente en ruta admin → redirige a `/habitaciones` (vía `adminGuard`).
- Backend responde 401 → limpia sesión y redirige a login (interceptor).
- Backend responde 403 → muestra "No tienes permisos para realizar esta acción" (interceptor).
