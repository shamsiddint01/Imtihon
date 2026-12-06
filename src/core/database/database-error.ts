import { BadRequestException, ConflictException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';

export function handleDatabaseError(error: unknown): never {
  if (error instanceof QueryFailedError) {
    const code = error.driverError?.code;
    if (code === '23505') {
      throw new ConflictException('A record with these values already exists.');
    }
    if (
      code === '23503' ||
      code === '23514' ||
      code === 'P0001' ||
      code === '22001'
    ) {
      throw new BadRequestException(
        'The operation violates a database relationship or business rule.',
      );
    }
  }

  throw error;
}
