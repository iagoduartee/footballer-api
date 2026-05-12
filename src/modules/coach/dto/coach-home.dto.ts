import { CoachProfileDetailDto } from './coach-profile-detail.dto';
import { CoachHomeTeamDto } from './coach-home-team.dto';

export class CoachHomeDto {
  coach: CoachProfileDetailDto;
  team: CoachHomeTeamDto | null;
}
