import { MatchWithTeamsDetailDto } from '../../match/dto/match-with-teams-detail.dto';
import { TeamSummaryDto } from '../../team/dto/team-summary.dto';
import { TournamentDetailDto } from './tournament-detail.dto';

export class TournamentDetailWithParticipatingTeamsDto extends TournamentDetailDto {
  participatingTeams: TeamSummaryDto[];
  matches: MatchWithTeamsDetailDto[];
}
