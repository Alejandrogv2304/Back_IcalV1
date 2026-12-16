import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PreguntaVersion } from './entities/pregunta-version.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PreguntaVersion])],
  exports: [TypeOrmModule],
})
export class PreguntasVersionesModule {}
