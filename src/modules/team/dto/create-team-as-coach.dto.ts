import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  ValidateIf,
} from 'class-validator';
import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';

const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;

export class CreateTeamAsCoachDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  city?: string;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.toUpperCase() : value,
  )
  @IsEnum(BrazilianState)
  state?: BrazilianState;

  @IsOptional()
  @IsString()
  about?: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @Matches(HEX_COLOR_PATTERN, {
    message: 'primaryColor must be a valid hex color (e.g. #16A34A)',
  })
  primaryColor?: string | null;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @Matches(HEX_COLOR_PATTERN, {
    message: 'secondaryColor must be a valid hex color (e.g. #14532D)',
  })
  secondaryColor?: string | null;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @Matches(HEX_COLOR_PATTERN, {
    message: 'accentColor must be a valid hex color (e.g. #FFFFFF)',
  })
  accentColor?: string | null;
}
