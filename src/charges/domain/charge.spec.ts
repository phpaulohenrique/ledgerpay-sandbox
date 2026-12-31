import {
  ChargeEntity,
  ChargeStatusEnum,
  CurrencyEnum,
  type ChargeSnapshot,
} from './charge.js';
import {
  InvalidChargeAmountError,
  InvalidChargeTransitionError,
} from './errors.js';

describe('ChargeEntity', () => {
  const createdAt = new Date('2026-01-01T00:00:00.000Z');
  const updatedAt = new Date('2026-01-01T00:00:01.000Z');

  function makeCharge(snapshot: Partial<ChargeSnapshot> = {}): ChargeEntity {
    return ChargeEntity.restore({
      id: 'charge-1',
      merchantId: 'merchant-1',
      amount: 1500,
      currency: CurrencyEnum.BRL,
      description: 'Pedido',
      status: ChargeStatusEnum.CREATED,
      createdAt,
      updatedAt,
      ...snapshot,
    });
  }

  it('rejects amounts that are not positive integer cents', () => {
    expect(() => makeCharge({ amount: 0 })).toThrow(InvalidChargeAmountError);
    expect(() => makeCharge({ amount: 1.5 })).toThrow(InvalidChargeAmountError);
  });

  it('protects dates passed into and returned from the entity', () => {
    const snapshotCreatedAt = new Date(createdAt);
    const charge = makeCharge({ createdAt: snapshotCreatedAt });

    snapshotCreatedAt.setUTCFullYear(2030);
    const returnedUpdatedAt = charge.getUpdatedAt();
    returnedUpdatedAt.setUTCFullYear(2030);

    expect(charge.getCreatedAt()).toEqual(createdAt);
    expect(charge.getUpdatedAt()).toEqual(updatedAt);
  });

  it('advances through the valid authorization and capture sequence', () => {
    const charge = makeCharge();
    const authorizationStartedAt = new Date('2026-01-01T00:01:00.000Z');
    const authorizedAt = new Date('2026-01-01T00:02:00.000Z');
    const captureStartedAt = new Date('2026-01-01T00:03:00.000Z');
    const capturedAt = new Date('2026-01-01T00:04:00.000Z');

    charge.startAuthorization(authorizationStartedAt);
    expect(charge.getStatus()).toBe(ChargeStatusEnum.AUTHORIZING);
    expect(charge.getUpdatedAt()).toEqual(authorizationStartedAt);

    charge.authorize(authorizedAt);
    expect(charge.getStatus()).toBe(ChargeStatusEnum.AUTHORIZED);

    charge.startCapture(captureStartedAt);
    expect(charge.getStatus()).toBe(ChargeStatusEnum.CAPTURING);

    charge.capture(capturedAt);
    expect(charge.getStatus()).toBe(ChargeStatusEnum.CAPTURED);
    expect(charge.getUpdatedAt()).toEqual(capturedAt);
  });

  it('allows authorization to fail', () => {
    const charge = makeCharge();
    charge.startAuthorization();

    charge.failAuthorization();

    expect(charge.getStatus()).toBe(ChargeStatusEnum.FAILED);
  });

  it('rejects an out-of-order transition without changing the status', () => {
    const charge = makeCharge();

    expect(() => charge.capture()).toThrow(InvalidChargeTransitionError);
    expect(charge.getStatus()).toBe(ChargeStatusEnum.CREATED);
  });
});
