import { TeamSummaryDto } from '../../team/dto/team-summary.dto';
import { MatchFinalizationPlayerDto } from './match-finalization-player.dto';

export class MatchFinalizationTeamDto extends TeamSummaryDto {
  players: MatchFinalizationPlayerDto[];
}
