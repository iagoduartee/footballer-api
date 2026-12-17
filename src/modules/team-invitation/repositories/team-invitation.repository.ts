import { TeamMembership } from '../../team-membership/entities/team-membership.entity';
import { TeamInvitationStatus } from '../enums/team-invitation-status.enum';
import { TeamInvitation } from '../entities/team-invitation.entity';

export abstract class TeamInvitationRepository {
  abstract create(invitation: TeamInvitation): Promise<TeamInvitation>;
  abstract findById(id: string): Promise<TeamInvitation | null>;
  abstract findByPlayerAndStatus(
    playerId: string,
    status?: TeamInvitationStatus,
  ): Promise<TeamInvitation[]>;
  abstract findByTeamIdAndStatus(
    teamId: string,
    status?: TeamInvitationStatus,
  ): Promise<TeamInvitation[]>;
  abstract findByTeamAndPlayer(
    teamId: string,
    playerId: string,
  ): Promise<TeamInvitation | null>;
  abstract saveWithNewMembership(
    invitation: TeamInvitation,
    membership: TeamMembership,
    previousMembershipToClose?: TeamMembership | null,
  ): Promise<TeamInvitation>;
  abstract save(invitation: TeamInvitation): Promise<TeamInvitation>;
}
