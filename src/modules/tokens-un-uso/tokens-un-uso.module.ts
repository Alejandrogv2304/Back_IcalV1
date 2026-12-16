import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TokenUnUso } from './entities/token-un-uso.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TokenUnUso])],
  exports: [TypeOrmModule],
})
export class TokensUnUsoModule {}
