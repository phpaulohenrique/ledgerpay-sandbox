import type { ChargeStatusEnum, CurrencyEnum } from '../../domain/charge.js';

export class ChargeOutput {
  id: string;
  amount: number;
  currency: CurrencyEnum;
  description: string;
  status: ChargeStatusEnum;
  createdAt: Date;
}
