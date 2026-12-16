import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Competencia } from './entities/competencia.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Competencia])],
  exports: [TypeOrmModule],
})
export class CompetenciasModule {}
