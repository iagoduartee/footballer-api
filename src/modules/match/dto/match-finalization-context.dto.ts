import { MatchDetailDto } from './match-detail.dto';
import { MatchFinalizationTeamDto } from './match-finalization-team.dto';

export class MatchFinalizationContextDto {
  match: MatchDetailDto;
  teamA: MatchFinalizationTeamDto;
  teamB: MatchFinalizationTeamDto;
}
