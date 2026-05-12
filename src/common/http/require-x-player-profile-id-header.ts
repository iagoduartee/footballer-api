import { BadRequestException } from '@nestjs/common';
import { isUUID } from 'class-validator';

/** Validates `x-player-profile-id` header until auth is wired. */
export function requirePlayerProfileIdFromHeader(
  header: string | string[] | undefined,
): string {
  const value = Array.isArray(header) ? header[0] : header;
  if (!value?.trim()) {
    throw new BadRequestException('x-player-profile-id header is required');
  }
  if (!isUUID(value, '4')) {
    throw new BadRequestException(
      'x-player-profile-id must be a valid UUID',
    );
  }
  return value;
}
