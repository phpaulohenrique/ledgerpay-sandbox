import { GetChargeUsecase } from './get-charge.usecase.js';
import { ChargeRepository } from './charge.repository.js';
import {
  ChargeEntity,
  ChargeStatusEnum,
  CurrencyEnum,
} from '../domain/charge.js';
import { ChargeNotFoundError } from '../domain/errors.js';

describe('GetChargeUsecase', () => {
  it('returns the charge found for the merchant', async () => {
    const charge = ChargeEntity.restore({
      id: 'charge-1',
      merchantId: 'merchant-1',
      amount: 1500,
      currency: CurrencyEnum.BRL,
      description: 'Pedido',
      status: ChargeStatusEnum.AUTHORIZED,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-01T00:01:00.000Z'),
    });
    const repository = {
      findById: vi.fn().mockResolvedValue(charge),
      findByIdempotencyKey: vi.fn(),
      create: vi.fn(),
    } satisfies ChargeRepository;

    const result = await new GetChargeUsecase(repository).execute(
      'merchant-1',
      'charge-1',
    );

    expect(repository.findById).toHaveBeenCalledWith('merchant-1', 'charge-1');
    expect(result).toEqual({
      id: 'charge-1',
      amount: 1500,
      currency: CurrencyEnum.BRL,
      description: 'Pedido',
      status: ChargeStatusEnum.AUTHORIZED,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    });
  });

  it('throws ChargeNotFoundError when the charge does not exist for the merchant', async () => {
    const repository = {
      findById: vi.fn().mockResolvedValue(null),
      findByIdempotencyKey: vi.fn(),
      create: vi.fn(),
    } satisfies ChargeRepository;

    await expect(
      new GetChargeUsecase(repository).execute('merchant-1', 'missing-charge'),
    ).rejects.toBeInstanceOf(ChargeNotFoundError);
  });
});
