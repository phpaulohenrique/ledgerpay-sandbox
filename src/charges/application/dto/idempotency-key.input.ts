import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class IdempotencyKeyInput {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Idempotency-Key must be a string' })
  @IsNotEmpty({ message: 'Idempotency-Key header is required' })
  @MaxLength(255, { message: 'Idempotency-Key must be at most 255 characters' })
  idempotencyKey: string;
}
