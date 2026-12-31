import type { ChargeStatusEnum } from './charge.js';

export class InvalidChargeAmountError extends Error {
  readonly code = 'INVALID_CHARGE_AMOUNT';

  constructor() {
    super('Charge amount must be a positive integer in cents');
    this.name = 'InvalidChargeAmountError';
  }
}

export class IdempotencyConflictError extends Error {
  readonly code = 'IDEMPOTENCY_CONFLICT';

  constructor() {
    super('Idempotency-Key was already used with a different request body');
    this.name = 'IdempotencyConflictError';
  }
}

export class ChargeNotFoundError extends Error {
  readonly code = 'CHARGE_NOT_FOUND';

  constructor() {
    super('Charge not found');
    this.name = 'ChargeNotFoundError';
  }
}

export class InvalidChargeTransitionError extends Error {
  readonly code = 'INVALID_CHARGE_TRANSITION';

  constructor(
    readonly currentStatus: ChargeStatusEnum,
    readonly attemptedStatus: ChargeStatusEnum,
  ) {
    super(`Cannot transition charge from ${currentStatus} to ${attemptedStatus}`);
    this.name = 'InvalidChargeTransitionError';
  }
}
