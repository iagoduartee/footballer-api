import { Injectable, NotFoundException } from '@nestjs/common';
import { TeamInvitationStatus } from '../../team-invitation/enums/team-invitation-status.enum';
import { TeamInvitationRepository } from '../../team-invitation/repositories/team-invitation.repository';
import { TeamRepository } from '../../team/repositories/team.repository';
import { CoachHomeDto } from '../dto/coach-home.dto';
import { CoachHomeTeamDto } from '../dto/coach-home-team.dto';
import { mapCoachProfileToDetailDto } from '../mappers/map-coach-profile-detail.mapper';
import { mapTeamInvitationToCoachPendingDto } from '../mappers/map-team-invitation-to-coach-pending.mapper';
import { CoachProfileRepository } from '../repositories/coach-profile.repository';

@Injectable()
export class GetCoachHomeUseCase {
  constructor(
    private readonly coachProfileRepository: CoachProfileRepository,
    private readonly teamRepository: TeamRepository,
    private readonly teamInvitationRepository: TeamInvitationRepository,
  ) {}

  async execute(coachProfileId: string): Promise<CoachHomeDto> {
    const coach = await this.coachProfileRepository.findById(coachProfileId);

    if (!coach) {
      throw new NotFoundException('Coach profile not found');
    }

    const teamEntity = await this.teamRepository.findByCoachId(coach.id);

    const dto = new CoachHomeDto();
    dto.coach = mapCoachProfileToDetailDto(coach);

    if (!teamEntity) {
      dto.team = null;
      return dto;
    }

    const pendingInvitations =
      await this.teamInvitationRepository.findByTeamIdAndStatus(
        teamEntity.id,
        TeamInvitationStatus.PENDING,
      );

    const teamDto = new CoachHomeTeamDto();
    teamDto.id = teamEntity.id;
    teamDto.name = teamEntity.name;
    teamDto.pendingInvites = pendingInvitations.map((invitation) =>
      mapTeamInvitationToCoachPendingDto(invitation),
    );

    dto.team = teamDto;
    return dto;
  }
}
