import { TeamSummaryDto } from '../../team/dto/team-summary.dto';
import { MatchPageDetailPlayerDto } from './match-page-detail-player.dto';

export class MatchPageDetailTeamRosterDto {
  team: TeamSummaryDto;
  players: MatchPageDetailPlayerDto[];
}
