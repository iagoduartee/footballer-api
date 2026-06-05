import { Match } from '../../match/entities/match.entity';
import { mapMatchToWithTeamsDetailDto } from '../../match/mappers/map-match-to-with-teams-detail.mapper';
import { mapTeamToSummaryDto } from '../../team/mappers/map-team-to-summary.mapper';
import { TeamRegistration } from '../../team-registration/entities/team-registration.entity';
import { TournamentDetailWithParticipatingTeamsDto } from '../dto/tournament-detail-with-participating-teams.dto';
import { Tournament } from '../entities/tournament.entity';
import { mapTournamentToDetailDto } from './map-tournament-to-detail.mapper';

export function mapTournamentToDetailWithParticipatingTeamsDto(
  tournament: Tournament,
  approvedRegistrations: TeamRegistration[],
  matches: Match[],
): TournamentDetailWithParticipatingTeamsDto {
  const dto = Object.assign(
    new TournamentDetailWithParticipatingTeamsDto(),
    mapTournamentToDetailDto(tournament),
  );
  dto.participatingTeams = approvedRegistrations.map((registration) =>
    mapTeamToSummaryDto(registration.team),
  );
  dto.matches = matches.map((match) => mapMatchToWithTeamsDetailDto(match));
  return dto;
}
