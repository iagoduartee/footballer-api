import { TournamentDetailDto } from '../dto/tournament-detail.dto';
import { Tournament } from '../entities/tournament.entity';

export function mapTournamentToDetailDto(
  tournament: Tournament,
): TournamentDetailDto {
  const dto = new TournamentDetailDto();
  dto.id = tournament.id;
  dto.name = tournament.name;
  dto.description = tournament.description;
  dto.city = tournament.city;
  dto.state = tournament.state;
  dto.startDate = tournament.startDate.toISOString();
  dto.endDate = tournament.endDate.toISOString();
  dto.organizerId = tournament.organizer.id;
  dto.organizerName = tournament.organizer.name;
  dto.status = tournament.status;
  dto.type = tournament.type;
  dto.leagueFormat = tournament.leagueFormat;
  dto.championTeamId = tournament.championTeam?.id ?? null;
  dto.championTeamName = tournament.championTeam?.name ?? null;
  dto.startedAt = tournament.startedAt?.toISOString() ?? null;
  dto.finishedAt = tournament.finishedAt?.toISOString() ?? null;
  dto.createdAt = tournament.createdAt.toISOString();
  dto.updatedAt = tournament.updatedAt.toISOString();
  return dto;
}
