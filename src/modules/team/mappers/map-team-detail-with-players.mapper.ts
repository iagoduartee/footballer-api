import { mapPlayerProfileToDetailDto } from '../../player/mappers/map-player-profile-detail.mapper';
import { TeamMembership } from '../../team-membership/entities/team-membership.entity';
import { TeamDetailWithPlayersDto } from '../dto/team-detail-with-players.dto';
import { Team } from '../entities/team.entity';
import { mapTeamToDetailDto } from './map-team-to-detail.mapper';

export function mapTeamDetailWithPlayersDto(
  team: Team,
  memberships: TeamMembership[],
): TeamDetailWithPlayersDto {
  const base = mapTeamToDetailDto(team);
  const dto = Object.assign(new TeamDetailWithPlayersDto(), base);
  dto.players = memberships.map((m) =>
    mapPlayerProfileToDetailDto(m.player),
  );
  return dto;
}
