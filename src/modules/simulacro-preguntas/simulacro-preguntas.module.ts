import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SimulacroPregunta } from './entities/simulacro-pregunta.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SimulacroPregunta])],
  exports: [TypeOrmModule],
})
export class SimulacroPreguntasModule {}
