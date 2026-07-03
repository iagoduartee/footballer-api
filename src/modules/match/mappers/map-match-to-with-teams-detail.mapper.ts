import { mapTeamToSummaryDto } from '../../team/mappers/map-team-to-summary.mapper';
import { MatchWithTeamsDetailDto } from '../dto/match-with-teams-detail.dto';
import { Match } from '../entities/match.entity';

export function mapMatchToWithTeamsDetailDto(match: Match): MatchWithTeamsDetailDto {
  const dto = new MatchWithTeamsDetailDto();
  dto.id = match.id;
  dto.tournamentId = match.tournament.id;
  dto.teamA = mapTeamToSummaryDto(match.teamA);
  dto.teamB = mapTeamToSummaryDto(match.teamB);
  dto.matchDate = match.matchDate ? match.matchDate.toISOString() : null;
  dto.location = match.location;
  dto.teamAScore = match.teamAScore;
  dto.teamBScore = match.teamBScore;
  dto.status = match.status;
  dto.roundId = match.round?.id ?? null;
  dto.roundNumber = match.round?.roundNumber ?? null;
  return dto;
}
