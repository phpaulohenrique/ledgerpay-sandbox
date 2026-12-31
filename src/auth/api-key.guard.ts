import { createHash } from 'node:crypto';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedRequest } from './authenticated-request.js';
import { PrismaService } from '../database/prisma.service.js';
import { IS_PUBLIC_KEY } from './is-public.decorator.js';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const match = authorization?.match(/^Bearer ([^\s]+)$/i);
    if (!match) throw new UnauthorizedException('Bearer API key is required');

    const apiKeyHash = createHash('sha256').update(match[1]).digest('hex');
    const merchant = await this.prisma.merchant.findUnique({
      where: { apiKeyHash },
      select: { id: true },
    });
    if (!merchant) throw new UnauthorizedException('Invalid API key');

    request.merchantId = merchant.id;
    return true;
  }
}
