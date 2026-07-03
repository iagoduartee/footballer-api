import { MatchDetailDto } from '../dto/match-detail.dto';
import { Match } from '../entities/match.entity';

export function mapMatchToDetailDto(match: Match): MatchDetailDto {
  const dto = new MatchDetailDto();
  dto.id = match.id;
  dto.tournamentId = match.tournament.id;
  dto.teamAId = match.teamA.id;
  dto.teamBId = match.teamB.id;
  dto.matchDate = match.matchDate ? match.matchDate.toISOString() : null;
  dto.location = match.location;
  dto.teamAScore = match.teamAScore;
  dto.teamBScore = match.teamBScore;
  dto.status = match.status;
  dto.roundId = match.round?.id ?? null;
  dto.roundNumber = match.round?.roundNumber ?? null;
  return dto;
}
