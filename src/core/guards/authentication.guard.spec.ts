import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { AuthenticationGuard } from './authentication.guard';
import { RequiresKey } from '../decorators/requires.decorator';

describe('AuthenticationGuard', () => {
  it('verifies a bearer token using the configured JwtService secret', async () => {
    const request = {
      headers: { authorization: 'Bearer access-token' },
    } as Request;
    const context = {
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({ getRequest: () => request }),
    } as ExecutionContext;
    const getAllAndMerge = jest.fn().mockReturnValue(['user:get-all']);
    const reflector = { getAllAndMerge } as Reflector;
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
});
