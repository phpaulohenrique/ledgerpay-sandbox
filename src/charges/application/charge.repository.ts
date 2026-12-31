import type { ChargeDetails, ChargeEntity } from '../domain/charge.js';

export abstract class ChargeRepository {
  abstract findByIdempotencyKey(
    merchantId: string,
    idempotencyKey: string,
  ): Promise<ChargeEntity | null>;
  abstract create(
    merchantId: string,
    idempotencyKey: string,
    input: ChargeDetails,
  ): Promise<ChargeEntity>;
  abstract findById(
    merchantId: string,
    chargeId: string,
  ): Promise<ChargeEntity | null>;
}

export class DuplicateIdempotencyKeyError extends Error {
  constructor() {
    super('Idempotency key already exists');
    this.name = 'DuplicateIdempotencyKeyError';
  }
}
