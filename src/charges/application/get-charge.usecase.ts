import { Inject, Injectable } from '@nestjs/common';
import { ChargeRepository } from './charge.repository.js';
import { ChargeNotFoundError } from '../domain/errors.js';
import { ChargeOutput } from './dto/charge.output.js';

@Injectable()
export class GetChargeUsecase {
  constructor(
    @Inject(ChargeRepository)
    private readonly chargeRepository: ChargeRepository,
  ) {}

  async execute(merchantId: string, chargeId: string): Promise<ChargeOutput> {
    const charge = await this.chargeRepository.findById(merchantId, chargeId);
    if (!charge) throw new ChargeNotFoundError();
    return {
      id: charge.getId(),
      amount: charge.getAmount(),
      currency: charge.getCurrency(),
      description: charge.getDescription(),
      status: charge.getStatus(),
      createdAt: charge.getCreatedAt(),
    };
  }
}
