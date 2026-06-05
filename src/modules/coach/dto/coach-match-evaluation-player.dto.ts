import { CoachMatchEvaluationPlayerEvaluationDto } from './coach-match-evaluation-player-evaluation.dto';
import { CoachMatchEvaluationPlayerStatDto } from './coach-match-evaluation-player-stat.dto';

export class CoachMatchEvaluationPlayerDto {
  playerId: string;
  name: string;
  username: string | null;
  position: string | null;
  teamId: string;
  teamName: string;
  matchPlayerStat: CoachMatchEvaluationPlayerStatDto;
  playerEvaluation: CoachMatchEvaluationPlayerEvaluationDto | null;
}
