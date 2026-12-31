import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Res,
  UseFilters,
} from '@nestjs/common';
import type { Response } from 'express';
import { CurrentMerchantId } from '../../auth/current-merchant-id.decorator.js';
import { CreateChargeUsecase } from '../application/create-charge.usecase.js';
import { GetChargeUsecase } from '../application/get-charge.usecase.js';
import { CreateChargeInput } from '../application/dto/create-charge.input.js';
import { IdempotencyKeyInput } from '../application/dto/idempotency-key.input.js';
import type { ChargeOutput } from '../application/dto/charge.output.js';
import { IdempotencyKeyHeader } from './idempotency-key-header.decorator.js';
import { ChargeDomainExceptionFilter } from './charge-domain-exception.filter.js';

@Controller('v1/charges')
@UseFilters(ChargeDomainExceptionFilter)
export class ChargesController {
  constructor(
    private readonly createChargeUsecase: CreateChargeUsecase,
    private readonly getChargeUsecase: GetChargeUsecase,
  ) {}

  @Post()
  async create(
    @CurrentMerchantId() merchantId: string,
    @IdempotencyKeyHeader() idempotencyKeyInput: IdempotencyKeyInput,
    @Body() input: CreateChargeInput,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ChargeOutput> {
    const result = await this.createChargeUsecase.execute(
      merchantId,
      idempotencyKeyInput.idempotencyKey,
      input,
    );
    response.status(201);
    return result.charge;
  }

  @Get(':id')
  async findOne(
    @CurrentMerchantId() merchantId: string,
    @Param('id') chargeId: string,
  ): Promise<ChargeOutput> {
    return this.getChargeUsecase.execute(merchantId, chargeId);
  }
}
