import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { aMinusculas } from '../../../common/transforms';

export class RegisterDto {
  @ApiProperty({ example: 'estudiante@correo.com', maxLength: 254 })
  @Transform(aMinusculas)
  @IsEmail({}, { message: 'El correo no es válido' })
  @MaxLength(254)
  @IsString({ message: 'El correo debe ser una cadena de texto' })
  correo: string;

  @ApiProperty({
    example: 'juan.perez',
    description: '3 a 30 caracteres: a-z, 0-9, punto o guion bajo',
  })
  @Transform(aMinusculas)
  @Matches(/^[a-z0-9_.]{3,30}$/, {
    message:
      'El nombre de usuario debe tener 3 a 30 caracteres (a-z, 0-9, punto o guion bajo)',
  })
  nombreUsuario: string;

  @ApiProperty({
    example: 'contrasena-larga-y-segura',
    minLength: 12,
    maxLength: 128,
  })
  @IsString()
  @MinLength(12, { message: 'La contraseña debe tener al menos 12 caracteres' })
  @MaxLength(128)
  contrasena: string;
}
