import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Marca un endpoint como público para que el AuthGuard global lo deje pasar
 * sin token (login, registro, verificación, etc.).
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
