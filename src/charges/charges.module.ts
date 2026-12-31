import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module.js';
import { ChargeRepository } from './application/charge.repository.js';
import { CreateChargeUsecase } from './application/create-charge.usecase.js';
import { GetChargeUsecase } from './application/get-charge.usecase.js';
import { PrismaChargeRepository } from './infrastructure/prisma-charge.repository.js';
import { ChargesController } from './presentation/charges.controller.js';

@Module({
  imports: [DatabaseModule],
  controllers: [ChargesController],
  providers: [
    CreateChargeUsecase,
    GetChargeUsecase,
    PrismaChargeRepository,
    { provide: ChargeRepository, useExisting: PrismaChargeRepository },
  ],
})
export class ChargesModule {}
