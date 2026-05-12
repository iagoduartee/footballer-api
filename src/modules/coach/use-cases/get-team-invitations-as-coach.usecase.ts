import { Injectable, NotFoundException } from '@nestjs/common';
import { TeamInvitationWithTeamPlayerDetailDto } from '../../team-invitation/dto/team-invitation-with-team-player-detail.dto';
import { TeamInvitationStatus } from '../../team-invitation/enums/team-invitation-status.enum';
import { mapTeamInvitationToWithTeamPlayerDetailDto } from '../../team-invitation/mappers/map-team-invitation-to-with-team-player-detail.mapper';
import { TeamInvitationRepository } from '../../team-invitation/repositories/team-invitation.repository';
import { TeamRepository } from '../../team/repositories/team.repository';

@Injectable()
export class GetTeamInvitationsAsCoachUseCase {
  constructor(
    private readonly teamRepository: TeamRepository,
    private readonly teamInvitationRepository: TeamInvitationRepository,
  ) {}

  async execute(
    coachProfileId: string,
    status?: TeamInvitationStatus,
  ): Promise<TeamInvitationWithTeamPlayerDetailDto[]> {
    const team = await this.teamRepository.findByCoachId(coachProfileId);
    if (!team) {
      throw new NotFoundException('No team found for this coach');
    }
    const invitations =
      await this.teamInvitationRepository.findByTeamIdAndStatus(team.id, status);
    return invitations.map((invitation) =>
      mapTeamInvitationToWithTeamPlayerDetailDto(invitation),
    );
  }
}
