import { RepositoryOptions } from '../../../common/database/repository-options';
import { TeamMembership } from '../entities/team-membership.entity';

export abstract class TeamMembershipRepository {
  abstract create(membership: TeamMembership): Promise<TeamMembership>;
  abstract save(membership: TeamMembership): Promise<TeamMembership>;
  abstract findByPlayerId(playerId: string): Promise<TeamMembership | null>;
  abstract findActiveByPlayerId(playerId: string): Promise<TeamMembership | null>;
  abstract findActiveByPlayerIdAndCoachId(
    playerId: string,
    coachId: string,
  ): Promise<TeamMembership | null>;
  abstract findAllByTeamId(
    teamId: string,
    options?: RepositoryOptions,
  ): Promise<TeamMembership[]>;
}
