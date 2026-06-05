import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { DiscoverPlayerProfileCardDto } from '../dto/discover-player-profile-card.dto';
import { DiscoverPlayerProfileRow } from '../repositories/player-profile.repository';
import { computeAgeFromBirthdate } from '../utils/compute-age-from-birthdate';

export function mapDiscoverPlayerProfileRowToCardDto(
  row: DiscoverPlayerProfileRow,
): DiscoverPlayerProfileCardDto {
  const dto = new DiscoverPlayerProfileCardDto();
  dto.id = row.id;
  dto.name = row.name;
  dto.position = row.position;
  dto.averageRating = row.averageRating;
  dto.totalGoals = row.totalGoals;
  dto.totalAssists = row.totalAssists;
  dto.mvpCount = row.mvpCount;
  dto.teamName = row.teamName;
  dto.age = computeAgeFromBirthdate(row.birthdate);
  dto.city = row.city;
  dto.state = row.state;
  dto.isAvailableForOffers = row.isAvailableForOffers;
  return dto;
}
