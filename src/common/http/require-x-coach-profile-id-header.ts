import { BadRequestException } from '@nestjs/common';
import { isUUID } from 'class-validator';

/** Validates `x-coach-profile-id` header until auth is wired. */
export function requireCoachProfileIdFromHeader(
  header: string | string[] | undefined,
): string {
  const value = Array.isArray(header) ? header[0] : header;
  if (!value?.trim()) {
    throw new BadRequestException('x-coach-profile-id header is required');
  }
  if (!isUUID(value, '4')) {
    throw new BadRequestException(
      'x-coach-profile-id must be a valid UUID',
    );
  }
  return value;
}
