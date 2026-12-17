import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail } from 'class-validator';
import { aMinusculas } from '../../../common/transforms';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'estudiante@correo.com' })
  @Transform(aMinusculas)
  @IsEmail({}, { message: 'El correo no es válido' })
  correo: string;
}
