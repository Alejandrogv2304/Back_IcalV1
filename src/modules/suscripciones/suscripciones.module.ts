import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Suscripcion } from './entities/suscripcion.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Suscripcion])],
  exports: [TypeOrmModule],
})
export class SuscripcionesModule {}
