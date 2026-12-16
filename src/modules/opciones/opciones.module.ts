import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Opcion } from './entities/opcion.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Opcion])],
  exports: [TypeOrmModule],
})
export class OpcionesModule {}
