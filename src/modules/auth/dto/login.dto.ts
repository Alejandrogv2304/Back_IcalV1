import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { aMinusculas } from '../../../common/transforms';

export class LoginDto {
  @ApiProperty({ example: 'estudiante@correo.com' })
  @Transform(aMinusculas)
  @IsEmail({}, { message: 'El correo no es válido' })
  correo: string;

  @ApiProperty({ example: 'contrasena-larga-y-segura' })
  @IsString()
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  contrasena: string;
}
