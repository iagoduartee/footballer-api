import { PlayerPublicProfileCoachEvaluationAveragesDto } from '../../player/dto/player-public-profile-coach-evaluation-averages.dto';

export class CoachProfileInternalInsightsDto {
  teamEvaluationAverages: PlayerPublicProfileCoachEvaluationAveragesDto | null;
  rosterPlayerCount: number;
}
