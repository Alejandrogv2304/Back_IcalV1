import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Sesion } from './entities/sesion.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Sesion])],
  exports: [TypeOrmModule],
})
export class SesionesModule {}
