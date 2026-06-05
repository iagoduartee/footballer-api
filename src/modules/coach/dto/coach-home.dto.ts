import { CoachProfileDetailDto } from './coach-profile-detail.dto';
import { CoachHomeMatchEvaluationDto } from './coach-home-match-evaluation.dto';
import { CoachHomeTeamDto } from './coach-home-team.dto';

export class CoachHomeDto {
  coach: CoachProfileDetailDto;
  team: CoachHomeTeamDto | null;
  matchEvaluations: CoachHomeMatchEvaluationDto[];
}
