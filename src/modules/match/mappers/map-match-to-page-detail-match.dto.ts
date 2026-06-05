import { mapTeamToSummaryDto } from '../../team/mappers/map-team-to-summary.mapper';
import { MatchPageDetailMatchDto } from '../dto/match-page-detail-match.dto';
import { MatchPageDetailTournamentDto } from '../dto/match-page-detail-tournament.dto';
import { Match } from '../entities/match.entity';

export function mapMatchToPageDetailMatchDto(match: Match): MatchPageDetailMatchDto {
  const tournament = new MatchPageDetailTournamentDto();
  tournament.id = match.tournament.id;
  tournament.name = match.tournament.name;
  const dto = new MatchPageDetailMatchDto();
  dto.id = match.id;
  dto.tournament = tournament;
  dto.matchDate = match.matchDate ? match.matchDate.toISOString() : null;
  dto.location = match.location;
  dto.status = match.status;
  dto.teamA = mapTeamToSummaryDto(match.teamA);
  dto.teamB = mapTeamToSummaryDto(match.teamB);
  dto.teamAScore = match.teamAScore;
  dto.teamBScore = match.teamBScore;
  return dto;
}
