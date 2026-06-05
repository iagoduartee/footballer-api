import { AuthCoachProfileDto } from './auth-coach-profile.dto';
import { AuthCompetitionOrganizerProfileDto } from './auth-competition-organizer-profile.dto';
import { AuthPlayerProfileDto } from './auth-player-profile.dto';

export class AuthLinkedProfilesDto {
  player: AuthPlayerProfileDto | null;
  coach: AuthCoachProfileDto | null;
  competitionOrganizer: AuthCompetitionOrganizerProfileDto | null;
}
