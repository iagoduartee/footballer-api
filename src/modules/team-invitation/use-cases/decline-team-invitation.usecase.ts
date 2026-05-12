import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PlayerProfileRepository } from '../../player/repositories/player-profile.repository';
import { TeamInvitationDetailDto } from '../dto/team-invitation-detail.dto';
import { TeamInvitationStatus } from '../enums/team-invitation-status.enum';
import { mapTeamInvitationToDetailDto } from '../mappers/map-team-invitation-to-detail.mapper';
import { TeamInvitationRepository } from '../repositories/team-invitation.repository';

@Injectable()
export class DeclineTeamInvitationUseCase {
  constructor(
    private readonly teamInvitationRepository: TeamInvitationRepository,
    private readonly playerProfileRepository: PlayerProfileRepository,
  ) {}

  async execute(
    invitationId: string,
    playerProfileId: string,
  ): Promise<TeamInvitationDetailDto> {
    const invitation =
      await this.teamInvitationRepository.findById(invitationId);

    if (!invitation) {
      throw new NotFoundException('Team invitation not found');
    }

    const player = await this.playerProfileRepository.findById(playerProfileId);

    if (!player) {
      throw new NotFoundException('Player profile not found');
    }

    if (player.id !== invitation.player.id) {
      throw new ForbiddenException(
        'You can only decline invitations addressed to your player profile',
      );
    }

    if (invitation.status !== TeamInvitationStatus.PENDING) {
      throw new BadRequestException(
        'Only pending invitations can be declined',
      );
    }

    invitation.status = TeamInvitationStatus.REJECTED;
    invitation.respondedAt = new Date();

    const saved = await this.teamInvitationRepository.save(invitation);

    return mapTeamInvitationToDetailDto(saved);
  }
}
