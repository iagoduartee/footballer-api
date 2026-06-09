import { TournamentAwardType } from '../enums/tournament-award-type.enum';

export class TournamentAwardDto {
  id: string;
  type: TournamentAwardType;
  playerId: string;
  playerName: string;
  teamId: string;
  teamName: string;
  statValue: number | null;
  tournamentId: string;
  tournamentName: string;
  createdAt: string;
}
