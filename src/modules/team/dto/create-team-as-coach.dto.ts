import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';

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
}
