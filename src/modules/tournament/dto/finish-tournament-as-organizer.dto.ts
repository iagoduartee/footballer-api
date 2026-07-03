import { IsOptional, IsUUID, ValidateIf } from 'class-validator';

export class FinishTournamentAsOrganizerDto {
  @ValidateIf((input: FinishTournamentAsOrganizerDto) => input.championTeamId != null)
  @IsUUID()
  championTeamId?: string;

  @IsUUID()
  bestPlayerId: string;
}
