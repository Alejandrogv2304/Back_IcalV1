import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NivelDificultad } from './entities/nivel-dificultad.entity';

@Module({
  imports: [TypeOrmModule.forFeature([NivelDificultad])],
  exports: [TypeOrmModule],
})
export class NivelesDificultadModule {}
