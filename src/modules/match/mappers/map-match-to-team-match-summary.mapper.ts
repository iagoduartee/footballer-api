import { TeamMatchSummaryDto } from '../dto/team-matches.dto';
import { Match } from '../entities/match.entity';
import { MatchStatus } from '../enums/match-status.enum';

export function mapMatchToTeamMatchSummaryDto(
  match: Match,
): TeamMatchSummaryDto {
  const dto = new TeamMatchSummaryDto();
  dto.id = match.id;
  dto.tournamentId = match.tournament.id;
  dto.tournamentName = match.tournament.name;
  dto.teamAId = match.teamA.id;
  dto.teamAName = match.teamA.name;
  dto.teamAScore = match.teamAScore;
  dto.teamAPrimaryColor = match.teamA.primaryColor;
  dto.teamASecondaryColor = match.teamA.secondaryColor;
  dto.teamAAccentColor = match.teamA.accentColor;
  dto.teamBId = match.teamB.id;
  dto.teamBName = match.teamB.name;
  dto.teamBScore = match.teamBScore;
  dto.teamBPrimaryColor = match.teamB.primaryColor;
  dto.teamBSecondaryColor = match.teamB.secondaryColor;
  dto.teamBAccentColor = match.teamB.accentColor;
  dto.matchDate = match.matchDate ? match.matchDate.toISOString() : null;
  dto.location = match.location;
  dto.status = match.status ?? MatchStatus.CREATED;
  return dto;
}
