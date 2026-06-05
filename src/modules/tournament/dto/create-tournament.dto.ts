import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { BrazilianState } from '../enums/brazilian-state.enum';
import { TournamentStatus } from '../enums/tournament-status.enum';

export class CreateTournamentDto {
  @IsString()
  name: string;

  @IsString()
  description: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.toUpperCase() : value,
  )
  @IsEnum(BrazilianState)
  state: BrazilianState;

  @IsDateString({ strict: true })
  startDate: string;

  @IsDateString({ strict: true })
  endDate: string;

  @IsOptional()
  @IsEnum(TournamentStatus)
  status?: TournamentStatus;
}
