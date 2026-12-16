import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventoPago } from './entities/evento-pago.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EventoPago])],
  exports: [TypeOrmModule],
})
export class EventosPagoModule {}
