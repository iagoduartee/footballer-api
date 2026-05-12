import { mapUserToPublicDto } from '../../user/mappers/map-user-to-public.mapper';
import { CoachProfileDetailDto } from '../dto/coach-profile-detail.dto';
import { CoachProfile } from '../entities/coach-profile.entity';

export function mapCoachProfileToDetailDto(
  profile: CoachProfile,
): CoachProfileDetailDto {
  const dto = new CoachProfileDetailDto();
  dto.id = profile.id;
  dto.licenseLevel = profile.licenseLevel;
  dto.isAvailableForOffers = profile.isAvailableForOffers ?? true;
  dto.user = mapUserToPublicDto(profile.user);
  return dto;
}
