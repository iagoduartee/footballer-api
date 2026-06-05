import { TournamentDetailDto } from '../../tournament/dto/tournament-detail.dto';

export class OrganizerTournamentDetailDto extends TournamentDetailDto {
  totalMatches: number;
  approvedTeams: number;
}
