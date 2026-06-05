import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { TournamentStatus } from '../../tournament/enums/tournament-status.enum';

export class GlobalSearchTournamentResultDto {
  id: string;
  name: string;
  city: string;
  state: BrazilianState;
  status: TournamentStatus;
}
