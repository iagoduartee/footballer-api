import { IsUUID } from 'class-validator';

export class FinishTournamentAsOrganizerDto {
  @IsUUID()
  championTeamId: string;

  @IsUUID()
  bestPlayerId: string;
}
