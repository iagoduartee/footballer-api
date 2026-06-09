import { TournamentAwardType } from '../../tournament/enums/tournament-award-type.enum';

export class PlayerTournamentAwardDto {
  type: TournamentAwardType;
  tournamentId: string;
  tournamentName: string;
  statValue: number | null;
  createdAt: string;
}
