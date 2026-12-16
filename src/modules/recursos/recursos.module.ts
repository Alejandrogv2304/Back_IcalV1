import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Recurso } from './entities/recurso.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Recurso])],
  exports: [TypeOrmModule],
})
export class RecursosModule {}
