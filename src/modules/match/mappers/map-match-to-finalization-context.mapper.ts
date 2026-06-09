import { TeamMembership } from '../../team-membership/entities/team-membership.entity';
import { mapMatchToDetailDto } from './map-match-to-detail.mapper';
import { MatchFinalizationContextDto } from '../dto/match-finalization-context.dto';
import { MatchFinalizationPlayerDto } from '../dto/match-finalization-player.dto';
import { MatchFinalizationTeamDto } from '../dto/match-finalization-team.dto';
import { Match } from '../entities/match.entity';

export function mapMatchToFinalizationContextDto(
  match: Match,
  teamAMemberships: TeamMembership[],
  teamBMemberships: TeamMembership[],
): MatchFinalizationContextDto {
  const dto = new MatchFinalizationContextDto();
  dto.match = mapMatchToDetailDto(match);
  dto.teamA = mapMatchAndMembershipsToTeam(match.teamA.id, match, teamAMemberships);
  dto.teamB = mapMatchAndMembershipsToTeam(match.teamB.id, match, teamBMemberships);
  dto.events = [];
  dto.playerStats = null;
  return dto;
}

function mapMatchAndMembershipsToTeam(
  teamId: string,
  match: Match,
  memberships: TeamMembership[],
): MatchFinalizationTeamDto {
  const team = match.teamA.id === teamId ? match.teamA : match.teamB;
  const dto = new MatchFinalizationTeamDto();
  dto.id = team.id;
  dto.name = team.name;
  dto.coach = {
    id: team.coach.id,
    name: team.coach.user.name,
  };
  dto.players = memberships.map((membership) => {
    const playerDto = new MatchFinalizationPlayerDto();
    playerDto.id = membership.player.id;
    playerDto.name = membership.player.user.name;
    playerDto.username = membership.player.user.username;
    playerDto.position = membership.player.position;
    return playerDto;
  });
  return dto;
}
