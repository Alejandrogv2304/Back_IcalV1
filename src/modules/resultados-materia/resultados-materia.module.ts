import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ResultadoMateria } from './entities/resultado-materia.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ResultadoMateria])],
  exports: [TypeOrmModule],
})
export class ResultadosMateriaModule {}
