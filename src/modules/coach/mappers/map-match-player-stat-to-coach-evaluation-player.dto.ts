import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { PlayerEvaluation } from '../../player-evaluation/entities/player-evaluation.entity';
import { CoachMatchEvaluationPlayerDto } from '../dto/coach-match-evaluation-player.dto';
import { CoachMatchEvaluationPlayerStatDto } from '../dto/coach-match-evaluation-player-stat.dto';
import { mapPlayerEvaluationToCoachEvaluationPlayerEvaluationDto } from './map-player-evaluation-to-coach-evaluation-player-evaluation.dto';

export function mapMatchPlayerStatToCoachEvaluationPlayerDto(
  stat: MatchPlayerStat,
  playerEvaluation?: PlayerEvaluation | null,
): CoachMatchEvaluationPlayerDto {
  const dto = new CoachMatchEvaluationPlayerDto();
  dto.playerId = stat.player.id;
  dto.name = stat.player.user.name;
  dto.username = stat.player.user.username;
  dto.position = stat.player.position;
  dto.teamId = stat.team.id;
  dto.teamName = stat.team.name;
  dto.matchPlayerStat = mapMatchPlayerStatToCoachEvaluationPlayerStatDto(stat);
  dto.playerEvaluation = playerEvaluation
    ? mapPlayerEvaluationToCoachEvaluationPlayerEvaluationDto(playerEvaluation)
    : null;
  return dto;
}

function mapMatchPlayerStatToCoachEvaluationPlayerStatDto(
  stat: MatchPlayerStat,
): CoachMatchEvaluationPlayerStatDto {
  const dto = new CoachMatchEvaluationPlayerStatDto();
  dto.id = stat.id;
  dto.didPlay = stat.didPlay;
  dto.goals = stat.goals;
  dto.assists = stat.assists;
  dto.yellowCards = stat.yellowCards;
  dto.redCards = stat.redCards;
  dto.isMvp = stat.isMvp;
  if (stat.didPlay && stat.systemRating != null) {
    dto.systemRating = stat.systemRating;
  }
  return dto;
}
