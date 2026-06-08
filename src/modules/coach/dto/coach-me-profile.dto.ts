import { CoachProfileInternalInsightsDto } from './coach-profile-internal-insights.dto';
import { CoachPublicProfileDto } from './coach-public-profile.dto';

export class CoachMeProfileDto extends CoachPublicProfileDto {
  internalInsights: CoachProfileInternalInsightsDto;
}
