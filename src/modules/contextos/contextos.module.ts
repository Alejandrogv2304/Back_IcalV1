import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Contexto } from './entities/contexto.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Contexto])],
  exports: [TypeOrmModule],
})
export class ContextosModule {}
