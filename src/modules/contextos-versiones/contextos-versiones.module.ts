import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContextoVersion } from './entities/contexto-version.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ContextoVersion])],
  exports: [TypeOrmModule],
})
export class ContextosVersionesModule {}
