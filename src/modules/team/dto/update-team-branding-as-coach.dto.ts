import { Transform } from 'class-transformer';
import {
  IsOptional,
  Matches,
  ValidateIf,
} from 'class-validator';

const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;

export class UpdateTeamBrandingAsCoachDto {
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
