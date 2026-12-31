import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  ChargeNotFoundError,
  InvalidChargeTransitionError,
  IdempotencyConflictError,
} from '../domain/errors.js';

@Catch(
  IdempotencyConflictError,
  ChargeNotFoundError,
  InvalidChargeTransitionError,
)
export class ChargeDomainExceptionFilter implements ExceptionFilter {
  catch(
    exception:
      | IdempotencyConflictError
      | ChargeNotFoundError
      | InvalidChargeTransitionError,
    host: ArgumentsHost,
  ): void {
    const statusCode = exception instanceof ChargeNotFoundError ? 404 : 409;
    const response = host.switchToHttp().getResponse<Response>();

    response.status(statusCode).json({
      statusCode,
      code: exception.code,
      message: exception.message,
    });
  }
}
