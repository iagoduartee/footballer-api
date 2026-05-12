import { Injectable } from '@nestjs/common';
import { TeamInvitationWithTeamPlayerDetailDto } from '../dto/team-invitation-with-team-player-detail.dto';
import { TeamInvitationStatus } from '../enums/team-invitation-status.enum';
import { mapTeamInvitationToWithTeamPlayerDetailDto } from '../mappers/map-team-invitation-to-with-team-player-detail.mapper';
import { TeamInvitationRepository } from '../repositories/team-invitation.repository';

@Injectable()
export class FindTeamInvitationsByPlayerAndStatusUseCase {
  constructor(
    private readonly teamInvitationRepository: TeamInvitationRepository,
  ) {}

  async execute(
    playerId: string,
    status?: TeamInvitationStatus,
  ): Promise<TeamInvitationWithTeamPlayerDetailDto[]> {
    const invitations = await this.teamInvitationRepository.findByPlayerAndStatus(
      playerId,
      status,
    );

    return invitations.map((invitation) =>
      mapTeamInvitationToWithTeamPlayerDetailDto(invitation),
    );
  }
}
