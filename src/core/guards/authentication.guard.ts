import { Request } from 'express';
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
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

    if (!request.headers.authorization) {
      if (requiredPermissions.length === 0) {
        return true;
      } else {
        return false;
      }
    }

    const [bearer, token] = request.headers.authorization.split(' ');
    if (!bearer || bearer != 'Bearer' || !token) {
      return false;
    }

    try {
      // @ts-ignore
      request.user = this.jwt.verify(token);
      return true;
    } catch {
      return false;
    }
  }
}
