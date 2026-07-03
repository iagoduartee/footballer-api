import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { TournamentStatus } from '../../tournament/enums/tournament-status.enum';

export class AdminTournamentListItemDto {
  id: string;
  name: string;
  city: string;
  state: BrazilianState;
  status: TournamentStatus;
  organizerId: string;
  organizerName: string;
  /** ISO 8601. */
  createdAt: string;
}
