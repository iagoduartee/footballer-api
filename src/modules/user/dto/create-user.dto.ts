import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  /** Stored without `@`, lowercase, unique when provided. */
  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null) return undefined;
    const s = String(value).trim().replace(/^@/, '').toLowerCase();
    return s === '' ? undefined : s;
  })
  @IsString()
  @Matches(/^[a-z0-9._]{2,30}$/, {
    message:
      'username must be 2–30 characters: lowercase letters, digits, dot, underscore',
  })
  username?: string;

  @IsDateString({ strict: true })
  birthdate: string;
}
