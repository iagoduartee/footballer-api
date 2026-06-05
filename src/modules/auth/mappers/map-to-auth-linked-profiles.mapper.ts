import { CoachProfile } from '../../coach/entities/coach-profile.entity';
import { CompetitionOrganizer } from '../../competition-organizer/entities/competition-organizer.entity';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { AuthCoachProfileDto } from '../dto/auth-coach-profile.dto';
import { AuthCompetitionOrganizerProfileDto } from '../dto/auth-competition-organizer-profile.dto';
import { AuthLinkedProfilesDto } from '../dto/auth-linked-profiles.dto';
import { AuthPlayerProfileDto } from '../dto/auth-player-profile.dto';

export type AuthLinkedProfileEntities = {
  player: PlayerProfile | null;
  coach: CoachProfile | null;
  competitionOrganizer: CompetitionOrganizer | null;
};

export function mapToAuthLinkedProfilesDto(
  entities: AuthLinkedProfileEntities,
): AuthLinkedProfilesDto {
  const dto = new AuthLinkedProfilesDto();
  dto.player = entities.player
    ? mapPlayerProfileToAuthDto(entities.player)
    : null;
  dto.coach = entities.coach ? mapCoachProfileToAuthDto(entities.coach) : null;
  dto.competitionOrganizer = entities.competitionOrganizer
    ? mapCompetitionOrganizerToAuthDto(entities.competitionOrganizer)
    : null;
  return dto;
}

export function createEmptyAuthLinkedProfilesDto(): AuthLinkedProfilesDto {
  const dto = new AuthLinkedProfilesDto();
  dto.player = null;
  dto.coach = null;
  dto.competitionOrganizer = null;
  return dto;
}

function mapPlayerProfileToAuthDto(profile: PlayerProfile): AuthPlayerProfileDto {
  const dto = new AuthPlayerProfileDto();
  dto.id = profile.id;
  dto.position = profile.position;
  dto.foot = profile.foot;
  dto.height = profile.height;
  dto.isAvailableForOffers = profile.isAvailableForOffers ?? true;
  return dto;
}

function mapCoachProfileToAuthDto(profile: CoachProfile): AuthCoachProfileDto {
  const dto = new AuthCoachProfileDto();
  dto.id = profile.id;
  dto.licenseLevel = profile.licenseLevel;
  dto.isAvailableForOffers = profile.isAvailableForOffers ?? true;
  return dto;
}

function mapCompetitionOrganizerToAuthDto(
  organizer: CompetitionOrganizer,
): AuthCompetitionOrganizerProfileDto {
  const dto = new AuthCompetitionOrganizerProfileDto();
  dto.id = organizer.id;
  dto.name = organizer.name;
  return dto;
}
