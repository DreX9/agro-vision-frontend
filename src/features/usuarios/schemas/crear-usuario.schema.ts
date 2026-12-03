import { z } from 'zod';
import {
  REGEX_CODIGO_ALFANUM,
  REGEX_DOCUMENTO,
  REGEX_NOMBRE_TECNICO,
  REGEX_SOLO_LETRAS,
  REGEX_TELEFONO,
  esFechaNacimientoValida,
} from '@/shared/utils/validaciones-input';

/**
 * @description Esquema de validación Zod para registro de nuevo usuario.
 */
export const crearUsuarioSchema = z.object({
  nombres: z
    .string()
    .trim()
    .min(1, 'Los nombres son requeridos')
    .min(2, 'Ingresa al menos 2 letras en nombres')
    .max(100, 'Los nombres no deben exceder 100 caracteres')
    .regex(REGEX_SOLO_LETRAS, 'Los nombres solo deben contener letras y espacios'),
  apellidos: z
    .string()
    .trim()
    .min(1, 'Los apellidos son requeridos')
    .min(2, 'Ingresa al menos 2 letras en apellidos')
    .max(100, 'Los apellidos no deben exceder 100 caracteres')
    .regex(REGEX_SOLO_LETRAS, 'Los apellidos solo deben contener letras y espacios'),
  correo: z
    .string()
    .trim()
    .min(1, 'El correo electrónico es requerido')
    .email('Ingresa un correo electrónico válido'),
  password: z
    .string()
    .min(4, 'La contraseña debe contener al menos 4 caracteres')
    .optional()
    .or(z.literal('')),
  rol: z.enum(['ADMINISTRADOR', 'AGRONOMO', 'SUPERVISOR', 'OPERADOR'] as const, {
    message: 'Selecciona un rol válido',
  }),
  sexo: z.enum(['MASCULINO', 'FEMENINO', 'OTRO'] as const).optional(),
  fechaNacimiento: z
    .string()
    .trim()
    .refine((v) => !v || esFechaNacimientoValida(v), {
      message: 'Fecha inválida. Usa formato YYYY-MM-DD (ej. 1992-05-15)',
    })
    .optional(),
  telefono: z
    .string()
    .trim()
    .refine((v) => !v || REGEX_TELEFONO.test(v), {
      message: 'El teléfono debe contener solo números (entre 7 y 15 dígitos)',
    })
    .optional(),
  direccion: z.string().trim().max(200, 'La dirección no debe exceder 200 caracteres').optional(),
  departamento: z
    .string()
    .trim()
    .refine((v) => !v || REGEX_SOLO_LETRAS.test(v), {
      message: 'El departamento solo debe contener letras',
    })
    .optional(),
  provincia: z
    .string()
    .trim()
    .refine((v) => !v || REGEX_SOLO_LETRAS.test(v), {
      message: 'La provincia solo debe contener letras',
    })
    .optional(),
  codigoEmpleado: z
    .string()
    .trim()
    .max(50, 'El código no debe exceder 50 caracteres')
    .refine((v) => !v || REGEX_CODIGO_ALFANUM.test(v), {
      message: 'El código solo puede contener letras, números y guiones',
    })
    .optional(),
  numeroDocumento: z
    .string()
    .trim()
    .refine((v) => !v || REGEX_DOCUMENTO.test(v), {
      message: 'El DNI debe tener exactamente 8 dígitos numéricos',
    })
    .optional(),
  especialidad: z
    .enum([
      'GENERAL',
      'PODADOR',
      'FUMIGADOR_APLICADOR',
      'REGADOR',
      'TRACTORISTA_MAQUINISTA',
      'COSECHADOR',
      'INJERTADOR',
    ] as const)
    .optional(),
  cuadrilla: z
    .string()
    .trim()
    .max(100, 'La cuadrilla no debe exceder 100 caracteres')
    .refine((v) => !v || REGEX_NOMBRE_TECNICO.test(v), {
      message: 'La cuadrilla contiene caracteres no permitidos',
    })
    .optional(),
});

/**
 * @description Esquema de validación Zod para edición de usuario existente (contraseña opcional).
 */
export const editarUsuarioSchema = crearUsuarioSchema.extend({
  password: z
    .string()
    .min(4, 'La contraseña debe contener al menos 4 caracteres')
    .optional()
    .or(z.literal('')),
});

export type CrearUsuarioFormulario = z.infer<typeof crearUsuarioSchema>;
export type EditarUsuarioFormulario = z.infer<typeof editarUsuarioSchema>;
export type UsuarioFormularioValores = EditarUsuarioFormulario;
