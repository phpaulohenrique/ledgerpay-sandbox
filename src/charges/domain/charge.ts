import {
  InvalidChargeAmountError,
  InvalidChargeTransitionError,
} from './errors.js';

export enum ChargeStatusEnum {
  CREATED = 'CREATED',
  AUTHORIZING = 'AUTHORIZING',
  AUTHORIZED = 'AUTHORIZED',
  CAPTURING = 'CAPTURING',
  CAPTURED = 'CAPTURED',
  FAILED = 'FAILED',
}

export enum CurrencyEnum {
  BRL = 'BRL',
}

export interface ChargeSnapshot {
  id: string;
  merchantId: string;
  amount: number;
  currency: CurrencyEnum;
  description: string;
  status: ChargeStatusEnum;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChargeDetails {
  amount: number;
  currency: CurrencyEnum;
  description: string;
}

export class ChargeEntity {
  private readonly id: string;
  private readonly merchantId: string;
  private readonly amount: number;
  private readonly currency: CurrencyEnum;
  private readonly description: string;
  private currentStatus: ChargeStatusEnum;
  private readonly createdAt: Date;
  private updatedAt: Date;

  private constructor(snapshot: ChargeSnapshot) {
    if (!Number.isSafeInteger(snapshot.amount) || snapshot.amount <= 0) {
      throw new InvalidChargeAmountError();
    }

    this.id = snapshot.id;
    this.merchantId = snapshot.merchantId;
    this.amount = snapshot.amount;
    this.currency = snapshot.currency;
    this.description = snapshot.description;
    this.currentStatus = snapshot.status;
    this.createdAt = new Date(snapshot.createdAt);
    this.updatedAt = new Date(snapshot.updatedAt);
  }

  static restore(snapshot: ChargeSnapshot): ChargeEntity {
    return new ChargeEntity(snapshot);
  }

  public getId(): string {
    return this.id;
  }

  public getMerchantId(): string {
    return this.merchantId;
  }

  public getAmount(): number {
    return this.amount;
  }

  public getCurrency(): CurrencyEnum {
    return this.currency;
  }

  public getDescription(): string {
    return this.description;
  }

  public getStatus(): ChargeStatusEnum {
    return this.currentStatus;
  }

  public getCreatedAt(): Date {
    return new Date(this.createdAt);
  }

  public getUpdatedAt(): Date {
    return new Date(this.updatedAt);
  }

  public startAuthorization(at: Date = new Date()): void {
    this.transition(ChargeStatusEnum.CREATED, ChargeStatusEnum.AUTHORIZING, at);
  }

  public authorize(at: Date = new Date()): void {
    this.transition(
      ChargeStatusEnum.AUTHORIZING,
      ChargeStatusEnum.AUTHORIZED,
      at,
    );
  }

  public failAuthorization(at: Date = new Date()): void {
    this.transition(ChargeStatusEnum.AUTHORIZING, ChargeStatusEnum.FAILED, at);
  }

  public startCapture(at: Date = new Date()): void {
    this.transition(
      ChargeStatusEnum.AUTHORIZED,
      ChargeStatusEnum.CAPTURING,
      at,
    );
  }

  public capture(at: Date = new Date()): void {
    this.transition(ChargeStatusEnum.CAPTURING, ChargeStatusEnum.CAPTURED, at);
  }

  private transition(
    expectedStatus: ChargeStatusEnum,
    nextStatus: ChargeStatusEnum,
    at: Date,
  ): void {
    if (this.currentStatus !== expectedStatus) {
      throw new InvalidChargeTransitionError(this.currentStatus, nextStatus);
    }

    this.currentStatus = nextStatus;
    this.updatedAt = new Date(at);
  }
}
