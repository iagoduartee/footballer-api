import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateTournamentMatchDto {
  @IsUUID('4')
  teamAId: string;

  @IsUUID('4')
  teamBId: string;

  @IsOptional()
  @IsDateString({ strict: true })
  matchDate?: string;

  @IsOptional()
  @IsString()
  location?: string;
}
