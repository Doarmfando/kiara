// Texto de cada error de la API por su `code` (docs/api/arquitectura/api.md).
export const errors: Record<string, string> = {
  NETWORK_ERROR: 'No hay conexión con el servidor. Revisa tu internet.',
  INVALID_CREDENTIALS: 'Usuario o contraseña incorrectos.',
  NOT_AUTHENTICATED: 'Tu sesión terminó. Vuelve a ingresar.',
  FORBIDDEN: 'No tienes permiso para esta acción.',
  NOT_FOUND: 'No encontrado.',
  VALIDATION_ERROR: 'Revisa los datos ingresados.',
  INTERNAL_ERROR: 'Ocurrió un error inesperado.',
  SLOT_TAKEN: 'Ese horario acaba de ocuparse. Elige otra hora.',
  INVALID_TIME_RANGE: 'La hora y la duración van en pasos de 30 minutos, mínimo 30 minutos.',
  INVALID_DATE_RANGE: 'La fecha inicial no puede ser posterior a la final.',
  INVALID_COLUMNS: 'Elige columnas válidas.',
  PAYMENT_EXCEEDS_BALANCE: 'El monto es mayor que lo que falta cobrar.',
  RESERVATION_NOT_EDITABLE: 'La reserva está anulada y no se puede modificar.',
  RESERVATION_HAS_PAYMENTS: 'La reserva tiene pagos: solo un administrador puede anularla.',
  PAYMENT_ALREADY_VOIDED: 'Ese pago ya estaba anulado.',
  PHONE_TAKEN: 'Ese teléfono ya pertenece a otro cliente.',
  CUSTOMER_HAS_RESERVATIONS: 'Este cliente tiene alquileres registrados: no se puede borrar.',
  USERNAME_TAKEN: 'Ese nombre de usuario ya existe.',
  CANNOT_CHANGE_SELF: 'No puedes cambiar tu propio rol ni desactivarte.',
}

export const defaultError = 'Ocurrió un error inesperado.'
