import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PlayerProfileRepository } from '../../player/repositories/player-profile.repository';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { TeamMembership } from '../../team-membership/entities/team-membership.entity';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { TeamInvitationDetailDto } from '../dto/team-invitation-detail.dto';
import { TeamInvitationStatus } from '../enums/team-invitation-status.enum';
import { mapTeamInvitationToDetailDto } from '../mappers/map-team-invitation-to-detail.mapper';
import { TeamInvitationRepository } from '../repositories/team-invitation.repository';

@Injectable()
export class AcceptTeamInvitationUseCase {
  constructor(
    private readonly teamInvitationRepository: TeamInvitationRepository,
    private readonly teamMembershipRepository: TeamMembershipRepository,
    private readonly playerProfileRepository: PlayerProfileRepository,
  ) {}

  async execute(
    invitationId: string,
    playerProfileId: string,
  ): Promise<TeamInvitationDetailDto> {
    const player = await this.playerProfileRepository.findById(playerProfileId);

    if (!player) {
      throw new NotFoundException('Player profile not found');
    }

    return this.acceptInvitation(invitationId, player);
  }

  async executeByUserId(
    invitationId: string,
    userId: string,
  ): Promise<TeamInvitationDetailDto> {
    const player = await this.playerProfileRepository.findByUserId(userId);

    if (!player) {
      throw new NotFoundException('Player profile not found');
    }

    return this.acceptInvitation(invitationId, player);
  }

  private async acceptInvitation(
    invitationId: string,
    player: PlayerProfile,
  ): Promise<TeamInvitationDetailDto> {
    const invitation =
      await this.teamInvitationRepository.findById(invitationId);

    if (!invitation) {
      throw new NotFoundException('Team invitation not found');
    }

    if (player.id !== invitation.player.id) {
      throw new ForbiddenException(
        'You can only accept invitations addressed to your player profile',
      );
    }

    if (invitation.status !== TeamInvitationStatus.PENDING) {
      throw new BadRequestException(
        'Only pending invitations can be accepted',
      );
    }

    const activeMembership =
      await this.teamMembershipRepository.findActiveByPlayerId(
        invitation.player.id,
      );

    let previousMembershipToClose: TeamMembership | null = null;

    if (activeMembership) {
      if (activeMembership.team.id === invitation.team.id) {
        throw new BadRequestException(
          'Player is already an active member of this team',
        );
      }
      activeMembership.leftAt = new Date();
      previousMembershipToClose = activeMembership;
    }

    invitation.status = TeamInvitationStatus.ACCEPTED;
    invitation.respondedAt = new Date();

    const membership = new TeamMembership();
    membership.team = invitation.team;
    membership.player = invitation.player;
    membership.joinedAt = new Date();
    membership.leftAt = null;

    const saved = await this.teamInvitationRepository.saveWithNewMembership(
      invitation,
      membership,
      previousMembershipToClose,
    );

    return mapTeamInvitationToDetailDto(saved);
  }
}
