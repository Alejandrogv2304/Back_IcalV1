import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Simulacro } from './entities/simulacro.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Simulacro])],
  exports: [TypeOrmModule],
})
export class SimulacrosModule {}
