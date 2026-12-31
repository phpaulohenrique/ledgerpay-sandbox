import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { CurrencyEnum } from '../../domain/charge.js';

export class CreateChargeInput {
  @IsInt()
  @Min(1)
  @Max(10000000)
  amount: number;

  @IsEnum(CurrencyEnum)
  currency: CurrencyEnum;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  description: string;
}
