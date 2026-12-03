import { z } from 'zod';
import { REGEX_NOMBRE_TECNICO, REGEX_SOLO_LETRAS } from '@/shared/utils/validaciones-input';

export const cultivoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'El nombre del cultivo es obligatorio')
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre no puede superar 100 caracteres')
    .regex(REGEX_SOLO_LETRAS, 'El nombre del cultivo solo debe contener letras y espacios'),
  nombreCientifico: z
    .string()
    .trim()
    .max(150, 'El nombre científico no puede superar 150 caracteres')
    .refine((v) => !v || REGEX_NOMBRE_TECNICO.test(v), {
      message: 'El nombre científico contiene caracteres no permitidos',
    })
    .optional(),
  variedadesDefault: z.array(z.string()),
  colorHex: z.string(),
  activo: z.boolean(),
});

export type CultivoFormValores = z.infer<typeof cultivoSchema>;
