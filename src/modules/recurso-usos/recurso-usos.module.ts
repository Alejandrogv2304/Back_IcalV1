import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecursoUso } from './entities/recurso-uso.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RecursoUso])],
  exports: [TypeOrmModule],
})
export class RecursoUsosModule {}
