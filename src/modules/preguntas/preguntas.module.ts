import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pregunta } from './entities/pregunta.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Pregunta])],
  exports: [TypeOrmModule],
})
export class PreguntasModule {}
