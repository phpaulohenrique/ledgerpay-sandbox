import { Injectable } from '@nestjs/common';
import { Prisma, type Payment, type PaymentStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import {
  ChargeEntity,
  ChargeStatusEnum,
  CurrencyEnum,
  type ChargeSnapshot,
  type ChargeDetails,
} from '../domain/charge.js';
import {
  ChargeRepository,
  DuplicateIdempotencyKeyError,
} from '../application/charge.repository.js';

function toDomainStatus(status: PaymentStatus): ChargeStatusEnum {
  switch (status) {
    case 'CREATED':
      return ChargeStatusEnum.CREATED;
    case 'AUTHORIZING':
      return ChargeStatusEnum.AUTHORIZING;
    case 'AUTHORIZED':
      return ChargeStatusEnum.AUTHORIZED;
    case 'CAPTURING':
      return ChargeStatusEnum.CAPTURING;
    case 'CAPTURED':
      return ChargeStatusEnum.CAPTURED;
    case 'FAILED':
      return ChargeStatusEnum.FAILED;
    default: {
      const exhaustiveCheck: never = status;
      throw new Error(`Unsupported payment status: ${exhaustiveCheck}`);
    }
  }
}

function toDomainCharge(payment: Payment): ChargeEntity {
  const currency = payment.currency.trim();
  if (currency !== CurrencyEnum.BRL) {
    throw new Error(`Unsupported payment currency: ${currency}`);
  }

  const snapshot: ChargeSnapshot = {
    ...payment,
    currency: CurrencyEnum.BRL,
    status: toDomainStatus(payment.status),
  };
  return ChargeEntity.restore(snapshot);
}

@Injectable()
export class PrismaChargeRepository extends ChargeRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findByIdempotencyKey(
    merchantId: string,
    idempotencyKey: string,
  ): Promise<ChargeEntity | null> {
    return this.prisma.payment
      .findUnique({
        where: { merchantId_idempotencyKey: { merchantId, idempotencyKey } },
      })
      .then((payment) => (payment ? toDomainCharge(payment) : null));
  }

  async create(
    merchantId: string,
    idempotencyKey: string,
    input: ChargeDetails,
  ): Promise<ChargeEntity> {
    try {
      const payment = await this.prisma.payment.create({
        data: {
          merchantId,
          idempotencyKey,
          amount: input.amount,
          currency: input.currency,
          description: input.description,
          status: 'CREATED',
        },
      });
      return toDomainCharge(payment);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new DuplicateIdempotencyKeyError();
      }
      throw error;
    }
  }

  findById(
    merchantId: string,
    chargeId: string,
  ): Promise<ChargeEntity | null> {
    return this.prisma.payment
      .findFirst({
        where: { id: chargeId, merchantId },
      })
      .then((payment) => (payment ? toDomainCharge(payment) : null));
  }
}
