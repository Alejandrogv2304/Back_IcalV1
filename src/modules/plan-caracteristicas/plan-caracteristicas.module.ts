import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlanCaracteristica } from './entities/plan-caracteristica.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PlanCaracteristica])],
  exports: [TypeOrmModule],
})
export class PlanCaracteristicasModule {}
