import { TournamentDetailDto } from '../dto/tournament-detail.dto';
import { Tournament } from '../entities/tournament.entity';

export function mapTournamentToDetailDto(
  tournament: Tournament,
): TournamentDetailDto {
  const dto = new TournamentDetailDto();
  dto.id = tournament.id;
  dto.name = tournament.name;
  dto.organizerId = tournament.organizer.id;
  return dto;
}
