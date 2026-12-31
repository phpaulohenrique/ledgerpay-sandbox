import { Inject, Injectable } from '@nestjs/common';
import {
  ChargeRepository,
  DuplicateIdempotencyKeyError,
} from './charge.repository.js';
import type { ChargeEntity } from '../domain/charge.js';
import { IdempotencyConflictError } from '../domain/errors.js';
import type { CreateChargeInput } from './dto/create-charge.input.js';
import { CreateChargeOutput } from './dto/create-charge.output.js';

@Injectable()
export class CreateChargeUsecase {
  constructor(
    @Inject(ChargeRepository)
    private readonly chargeRepository: ChargeRepository,
  ) {}

  async execute(
    merchantId: string,
    idempotencyKey: string,
    input: CreateChargeInput,
  ): Promise<CreateChargeOutput> {
    const existing = await this.chargeRepository.findByIdempotencyKey(
      merchantId,
      idempotencyKey,
    );
    if (existing) return this.replayOrConflict(existing, input);

    try {
      const charge = await this.chargeRepository.create(
        merchantId,
        idempotencyKey,
        input,
      );
      return {
        charge: {
          id: charge.getId(),
          amount: charge.getAmount(),
          currency: charge.getCurrency(),
          description: charge.getDescription(),
          status: charge.getStatus(),
          createdAt: charge.getCreatedAt(),
        },
      };
    } catch (error) {
      if (!(error instanceof DuplicateIdempotencyKeyError)) throw error;

      const concurrentCharge = await this.chargeRepository.findByIdempotencyKey(
        merchantId,
        idempotencyKey,
      );
      if (!concurrentCharge) throw error;
      return this.replayOrConflict(concurrentCharge, input);
    }
  }

  private replayOrConflict(
    charge: ChargeEntity,
    input: CreateChargeInput,
  ): CreateChargeOutput {
    if (
      charge.getAmount() !== input.amount ||
      charge.getCurrency() !== input.currency ||
      charge.getDescription() !== input.description
    ) {
      throw new IdempotencyConflictError();
    }
    return {
      charge: {
        id: charge.getId(),
        amount: charge.getAmount(),
        currency: charge.getCurrency(),
        description: charge.getDescription(),
        status: charge.getStatus(),
        createdAt: charge.getCreatedAt(),
      },
    };
  }
}
