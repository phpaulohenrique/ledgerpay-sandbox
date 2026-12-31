import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

export const IdempotencyKeyHeader = createParamDecorator(
  (_data: unknown, context: ExecutionContext): { idempotencyKey?: unknown } => {
    const request = context.switchToHttp().getRequest<Request>();
    return { idempotencyKey: request.headers['idempotency-key'] };
  },
);
