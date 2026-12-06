import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { AuthenticationGuard } from './authentication.guard';
import { RequiresKey } from '../decorators/requires.decorator';

describe('AuthenticationGuard', () => {
  function createContext(authorization?: string, requiresAuth = true) {
    const request = {
      headers: authorization ? { authorization } : {},
    } as Request;
    const context = {
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({ getRequest: () => request }),
    } as ExecutionContext;
    const getAllAndMerge = jest
      .fn()
      .mockReturnValue(requiresAuth ? ['user:get-all'] : []);
    const reflector = { getAllAndMerge } as Reflector;

    return { context, getAllAndMerge, reflector, request };
  }

  it('verifies a bearer token using the configured JwtService secret', async () => {
    const { context, getAllAndMerge, reflector, request } =
      createContext('Bearer access-token');
    const verify = jest.fn().mockReturnValue({ id: 7 });
    const jwt = { verify } as JwtService;
    const guard = new AuthenticationGuard(reflector, jwt);

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(getAllAndMerge).toHaveBeenCalledWith(RequiresKey, [
      context.getHandler(),
      context.getClass(),
    ]);
    expect(verify).toHaveBeenCalledWith('access-token');
    expect((request as Request & { user: { id: number } }).user).toEqual({
      id: 7,
    });
  });

  it('returns unauthorized when a protected route has no token', async () => {
    const { context, reflector } = createContext();
    const guard = new AuthenticationGuard(reflector, {} as JwtService);

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('returns unauthorized when a bearer token is invalid', async () => {
    const { context, reflector } = createContext('Bearer invalid-token');
    const guard = new AuthenticationGuard(reflector, {
      verify: jest.fn(() => {
        throw new Error('Invalid token');
      }),
    } as JwtService);

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('allows requests without tokens when the route is public', async () => {
    const { context, reflector } = createContext(undefined, false);
    const guard = new AuthenticationGuard(reflector, {} as JwtService);

    await expect(guard.canActivate(context)).resolves.toBe(true);
  });
});
