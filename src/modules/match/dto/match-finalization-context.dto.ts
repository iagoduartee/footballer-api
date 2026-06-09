import { MatchEventSummaryDto } from '../../match-event/dto/match-event-summary.dto';
import { FinalizeMatchPlayerStatDto } from './finalize-match-player-stat.dto';
import { MatchDetailDto } from './match-detail.dto';
import { MatchFinalizationTeamDto } from './match-finalization-team.dto';

export class MatchFinalizationContextDto {
  match: MatchDetailDto;
  teamA: MatchFinalizationTeamDto;
  teamB: MatchFinalizationTeamDto;
  events: MatchEventSummaryDto[];
  playerStats: FinalizeMatchPlayerStatDto[] | null;
}
