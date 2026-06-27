import { HttpErrorResponse } from "@angular/common/http";

export function obtenerMensajeError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return "No se pudo conectar con el servidor. Verifica que el servicio est\u00e9 ejecut\u00e1ndose.";
    }

    const mensajeServidor = error.error?.message || error.error;
    if (typeof mensajeServidor === "string" && mensajeServidor.length > 0) {
      return mensajeServidor;
    }

    switch (error.status) {
      case 400:
        return "Solicitud inv\u00e1lida. Verifica los datos ingresados.";
      case 401:
        return "No autorizado. Inicia sesi\u00f3n nuevamente.";
      case 403:
        return "Acceso denegado. No tienes permisos para esta acci\u00f3n.";
      case 404:
        return "Recurso no encontrado.";
      case 409:
        return "Conflicto. El recurso ya existe o hay datos duplicados.";
      case 500:
        return "Error interno del servidor. Intenta nuevamente m\u00e1s tarde.";
      default:
        return `Error inesperado (c\u00f3digo ${error.status})`;
    }
  }
  return "Ocurri\u00f3 un error inesperado.";
}
