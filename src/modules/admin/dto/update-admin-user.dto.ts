import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  ValidateIf,
} from 'class-validator';
import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { UserDefaultRole } from '../../user/enums/user-default-role.enum';

export class UpdateAdminUserDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null) return undefined;
    const s = String(value).trim().replace(/^@/, '').toLowerCase();
    return s === '' ? null : s;
  })
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString()
  @Matches(/^[a-z0-9._]{2,30}$/, {
    message:
      'username must be 2–30 characters: lowercase letters, digits, dot, underscore',
  })
  username?: string | null;

  @IsOptional()
  @IsEnum(UserDefaultRole)
  defaultRole?: UserDefaultRole | null;

  @IsOptional()
  @IsDateString({ strict: true })
  birthdate?: string;

  @IsOptional()
  @IsString()
  city?: string | null;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.toUpperCase() : value,
  )
  @IsEnum(BrazilianState)
  state?: BrazilianState | null;

  @IsOptional()
  @IsString()
  about?: string | null;
}
