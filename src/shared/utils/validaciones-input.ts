/**
 * @description Expresiones regulares y sanitizadores en tiempo real para inputs de formularios.
 */

export const REGEX_SOLO_LETRAS = /^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]+$/;
export const REGEX_SOLO_NUMEROS = /^[0-9]+$/;
export const REGEX_TELEFONO = /^[0-9]{7,15}$/;
export const REGEX_DOCUMENTO = /^[0-9]{8}$/;
export const REGEX_FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/;
export const REGEX_CODIGO_ALFANUM = /^[a-zA-Z0-9-]+$/;
export const REGEX_NOMBRE_TECNICO = /^[a-zA-Z0-9áéíóúÁÉÍÓÚüÜñÑ\s.\-/()]+$/;

/** Permite únicamente letras (con tildes y ñ) y espacios. */
export const soloLetras = (valor: string): string =>
  valor.replace(/[^a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]/g, '').replace(/\s{2,}/g, ' ');

/** Permite únicamente dígitos numéricos (0-9). */
export const soloNumeros = (valor: string): string => valor.replace(/[^0-9]/g, '');

/** Permite únicamente dígitos y guiones para fechas YYYY-MM-DD. */
export const soloFechaIso = (valor: string): string => valor.replace(/[^0-9-]/g, '');

/** Permite únicamente letras, números y guion para códigos internos. */
export const soloCodigoAlfanumerico = (valor: string): string =>
  valor.replace(/[^a-zA-Z0-9-]/g, '').toUpperCase();

/** Permite texto descriptivo seguro sin caracteres especiales inválidos. */
export const soloTextoSeguro = (valor: string): string =>
  valor.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚüÜñÑ\s.\-/(),]/g, '');

/** Valida que una cadena YYYY-MM-DD corresponda a una fecha calendario real y no futura. */
export const esFechaNacimientoValida = (valor: string): boolean => {
  if (!REGEX_FECHA_ISO.test(valor)) return false;
  const fecha = new Date(`${valor}T00:00:00`);
  if (Number.isNaN(fecha.getTime())) return false;
  const [anio, mes, dia] = valor.split('-').map(Number);
  if (
    fecha.getFullYear() !== anio ||
    fecha.getMonth() + 1 !== mes ||
    fecha.getDate() !== dia
  ) {
    return false;
  }
  const hoy = new Date();
  return fecha <= hoy && anio >= 1920;
};

/**
 * @description Genera la contraseña inicial:
 * primera letra del nombre + primer apellido + primeros 3 dígitos del DNI (en minúsculas, sin tildes).
 */
export const generarPasswordInicial = (
  nombres: string,
  apellidos: string,
  numeroDocumento?: string | null,
): string => {
  const limpiar = (txt: string) =>
    txt
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toLowerCase();

  const primeraLetraNombre = limpiar(nombres.trim().split(/\s+/)[0] || '').charAt(0) || 'u';
  const primerApellido = limpiar(apellidos.trim().split(/\s+/)[0] || '') || 'agro';
  const dni3 = (numeroDocumento || '').replace(/\D/g, '').slice(0, 3).padStart(3, '0');

  return `${primeraLetraNombre}${primerApellido}${dni3}`;
};
