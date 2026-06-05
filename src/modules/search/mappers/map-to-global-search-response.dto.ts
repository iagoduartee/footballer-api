import { DiscoverPlayerProfileCardDto } from '../../player/dto/discover-player-profile-card.dto';
import { CoachGlobalSearchRow } from '../../coach/repositories/coach-profile.repository';
import { TeamGlobalSearchRow } from '../../team/repositories/team.repository';
import { TournamentGlobalSearchRow } from '../../tournament/repositories/tournament.repository';
import { GlobalSearchCoachResultDto } from '../dto/global-search-coach-result.dto';
import { GlobalSearchResponseDto } from '../dto/global-search-response.dto';
import { GlobalSearchTeamResultDto } from '../dto/global-search-team-result.dto';
import { GlobalSearchTournamentResultDto } from '../dto/global-search-tournament-result.dto';

type MapToGlobalSearchResponseInput = {
  players: DiscoverPlayerProfileCardDto[];
  playersTotal: number;
  coaches: CoachGlobalSearchRow[];
  teams: TeamGlobalSearchRow[];
  tournaments: TournamentGlobalSearchRow[];
};

export function mapToGlobalSearchResponse(
  input: MapToGlobalSearchResponseInput,
): GlobalSearchResponseDto {
  const response = new GlobalSearchResponseDto();
  response.players = input.players;
  response.playersTotal = input.playersTotal;
  response.coaches = input.coaches.map(mapCoachRow);
  response.teams = input.teams.map(mapTeamRow);
  response.tournaments = input.tournaments.map(mapTournamentRow);
  return response;
}

function mapCoachRow(row: CoachGlobalSearchRow): GlobalSearchCoachResultDto {
  const dto = new GlobalSearchCoachResultDto();
  dto.id = row.id;
  dto.name = row.name;
  dto.currentTeamName = row.currentTeamName;
  return dto;
}

function mapTeamRow(row: TeamGlobalSearchRow): GlobalSearchTeamResultDto {
  const dto = new GlobalSearchTeamResultDto();
  dto.id = row.id;
  dto.name = row.name;
  dto.city = row.city;
  dto.state = row.state;
  return dto;
}

function mapTournamentRow(
  row: TournamentGlobalSearchRow,
): GlobalSearchTournamentResultDto {
  const dto = new GlobalSearchTournamentResultDto();
  dto.id = row.id;
  dto.name = row.name;
  dto.city = row.city;
  dto.state = row.state;
  dto.status = row.status;
  return dto;
}
