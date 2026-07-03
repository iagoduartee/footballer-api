import { BrazilianState } from '../enums/brazilian-state.enum';
import { LeagueFormat } from '../enums/league-format.enum';
import { TournamentStatus } from '../enums/tournament-status.enum';
import { TournamentType } from '../enums/tournament-type.enum';

export class TournamentDetailDto {
  id: string;
  name: string;
  description: string;
  city: string;
  state: BrazilianState;
  /** ISO 8601. */
  startDate: string;
  /** ISO 8601. */
  endDate: string;
  organizerId: string;
  organizerName: string;
  status: TournamentStatus;
  type: TournamentType;
  leagueFormat: LeagueFormat;
  championTeamId: string | null;
  championTeamName: string | null;
  /** ISO 8601. */
  startedAt: string | null;
  /** ISO 8601. */
  finishedAt: string | null;
  /** ISO 8601. */
  createdAt: string;
  /** ISO 8601. */
  updatedAt: string;
}
