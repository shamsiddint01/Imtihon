import { Request } from 'express';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RequiresKey } from '../decorators/requires.decorator';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthenticationGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private jwt: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndMerge(RequiresKey, [
      context.getHandler(),
      context.getClass(),
    ]);

    const http = context.switchToHttp();
    const request: Request = http.getRequest();

    const authorization = request.headers.authorization;
    if (!authorization) {
      if (requiredPermissions.length === 0) return true;
      throw new UnauthorizedException();
    }

    const [bearer, token, ...extra] = authorization.split(' ');
    if (bearer !== 'Bearer' || !token || extra.length > 0) {
      throw new UnauthorizedException();
    }

    let payload: { id: number };
    try {
      payload = this.jwt.verify<{ id: number }>(token);
    } catch {
      throw new UnauthorizedException();
    }

    if (!Number.isInteger(payload.id) || payload.id < 1) {
      throw new UnauthorizedException();
    }

    (request as Request & { user: { id: number } }).user = payload;
    return true;
  }
}
