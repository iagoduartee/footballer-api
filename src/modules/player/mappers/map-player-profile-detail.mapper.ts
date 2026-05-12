import { mapUserToPublicDto } from '../../user/mappers/map-user-to-public.mapper';
import { PlayerProfileDetailDto } from '../dto/player-profile-detail.dto';
import { PlayerProfile } from '../entities/player-profile.entity';

export function mapPlayerProfileToDetailDto(
  profile: PlayerProfile,
): PlayerProfileDetailDto {
  const dto = new PlayerProfileDetailDto();
  dto.id = profile.id;
  dto.position = profile.position;
  dto.foot = profile.foot;
  dto.height = profile.height;
  dto.isAvailableForOffers = profile.isAvailableForOffers ?? true;
  dto.user = mapUserToPublicDto(profile.user);
  return dto;
}
