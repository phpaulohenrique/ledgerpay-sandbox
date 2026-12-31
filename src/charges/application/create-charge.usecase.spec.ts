import { CreateChargeUsecase } from './create-charge.usecase.js';
import {
  ChargeRepository,
  DuplicateIdempotencyKeyError,
} from './charge.repository.js';
import {
  ChargeEntity,
  ChargeStatusEnum,
  CurrencyEnum,
  type ChargeSnapshot,
} from '../domain/charge.js';
import { IdempotencyConflictError } from '../domain/errors.js';
import type { CreateChargeInput } from './dto/create-charge.input.js';

describe('CreateChargeUsecase', () => {
  const merchantId = 'merchant-1';
  const idempotencyKey = 'order-123';
  const input: CreateChargeInput = {
    amount: 1500,
    currency: CurrencyEnum.BRL,
    description: 'Pedido',
  };

  function makeCharge(snapshot: Partial<ChargeSnapshot> = {}): ChargeEntity {
    const timestamp = new Date('2026-01-01T00:00:00.000Z');
    return ChargeEntity.restore({
      id: 'charge-1',
      merchantId,
      ...input,
      status: ChargeStatusEnum.CREATED,
      createdAt: timestamp,
      updatedAt: timestamp,
      ...snapshot,
    });
  }

  it('creates a charge when the idempotency key does not exist', async () => {
    const charge = makeCharge();
    const create = vi.fn().mockResolvedValue(charge);
    const repository = {
      findByIdempotencyKey: vi.fn().mockResolvedValue(null),
      create,
      findById: vi.fn(),
    } satisfies ChargeRepository;

    const result = await new CreateChargeUsecase(repository).execute(
      merchantId,
      idempotencyKey,
      input,
    );

    expect(result.charge.id).toBe(charge.getId());
    expect(create).toHaveBeenCalledWith(merchantId, idempotencyKey, input);
  });

  it('returns the existing charge for the same key and request body', async () => {
    const charge = makeCharge();
    const create = vi.fn();
    const repository = {
      findByIdempotencyKey: vi.fn().mockResolvedValue(charge),
      create,
      findById: vi.fn(),
    } satisfies ChargeRepository;

    const result = await new CreateChargeUsecase(repository).execute(
      merchantId,
      idempotencyKey,
      input,
    );

    expect(result.charge.id).toBe(charge.getId());
    expect(create).not.toHaveBeenCalled();
  });

  it('throws a conflict when the same key is reused with a different body', async () => {
    const repository = {
      findByIdempotencyKey: vi.fn().mockResolvedValue(makeCharge()),
      create: vi.fn(),
      findById: vi.fn(),
    } satisfies ChargeRepository;

    await expect(
      new CreateChargeUsecase(repository).execute(merchantId, idempotencyKey, {
        ...input,
        amount: 2000,
      }),
    ).rejects.toBeInstanceOf(IdempotencyConflictError);
  });

  it('recovers the winning charge after a concurrent key collision', async () => {
    const charge = makeCharge();
    const findByIdempotencyKey = vi
      .fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(charge);
    const repository = {
      findByIdempotencyKey,
      create: vi.fn().mockRejectedValue(new DuplicateIdempotencyKeyError()),
      findById: vi.fn(),
    } satisfies ChargeRepository;

    const result = await new CreateChargeUsecase(repository).execute(
      merchantId,
      idempotencyKey,
      input,
    );

    expect(result.charge.id).toBe(charge.getId());
    expect(findByIdempotencyKey).toHaveBeenCalledTimes(2);
  });

  it('rethrows the collision when the concurrent charge cannot be recovered', async () => {
    const duplicateError = new DuplicateIdempotencyKeyError();
    const repository = {
      findByIdempotencyKey: vi
        .fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null),
      create: vi.fn().mockRejectedValue(duplicateError),
      findById: vi.fn(),
    } satisfies ChargeRepository;

    await expect(
      new CreateChargeUsecase(repository).execute(
        merchantId,
        idempotencyKey,
        input,
      ),
    ).rejects.toBe(duplicateError);
  });
});
