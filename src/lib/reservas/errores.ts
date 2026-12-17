/** Traduce los códigos que lanzan las funciones de la base de datos a mensajes claros. */
const MENSAJES: Record<string, string> = {
  NO_AUTENTICADO: "Inicia sesión para reservar.",
  CUENTA_INACTIVA: "Tu cuenta está desactivada. Contacta con el club.",
  RESERVAS_DESHABILITADAS: "La reserva online no está activada en este momento.",
  DURACION_NO_PERMITIDA: "Esa duración no está disponible.",
  HORA_INICIO_NO_VALIDA: "Esa hora de inicio no es válida.",
  FUERA_DE_ANTELACION_MINIMA: "Esa hora ya no se puede reservar.",
  FUERA_DE_ANTELACION_MAXIMA: "Todavía no se puede reservar con tanta antelación.",
  PISTA_NO_ENCONTRADA: "La pista no existe.",
  PISTA_NO_DISPONIBLE: "La pista no está disponible (mantenimiento o inactiva).",
  FUERA_DE_HORARIO: "La reserva queda fuera del horario de apertura.",
  FRANJA_BLOQUEADA: "Esa franja está bloqueada por el club.",
  FRANJA_OCUPADA: "Alguien acaba de reservar esa franja. Elige otra hora.",
  LIMITE_RESERVAS_ACTIVAS: "Has alcanzado el máximo de reservas activas.",
  TARIFA_NO_CONFIGURADA: "El club aún no ha configurado la tarifa para esa hora.",
  PRECIO_NO_VALIDO: "Precio no válido.",
  PROMOCION_NO_VALIDA: "El código promocional no es válido o ha caducado.",
  PROMOCION_AGOTADA: "El código promocional se ha agotado.",
  PROMOCION_YA_USADA: "Ya has usado este código promocional.",
  RESERVA_NO_ENCONTRADA: "No se ha encontrado la reserva.",
  RESERVA_NO_CANCELABLE: "Esta reserva ya no se puede cancelar.",
  CANCELACION_NO_CONFIGURADA: "Para cancelar, contacta con el club.",
  FUERA_DE_PLAZO_CANCELACION: "Ha pasado el plazo para cancelar online. Contacta con el club.",
  NO_AUTORIZADO: "No tienes permiso para esta acción.",
  FALTA_CLIENTE: "Indica el cliente de la reserva.",
  FECHA_FUERA_DE_RANGO: "Solo se puede consultar la disponibilidad de los próximos días.",
  DATOS_INCOMPLETOS: "Faltan datos de la reserva.",
};

export function mensajeError(error: { message?: string } | null | undefined, porDefecto = "Ha ocurrido un error. Inténtalo de nuevo.") {
  if (!error?.message) return porDefecto;
  return MENSAJES[error.message] ?? porDefecto;
}
