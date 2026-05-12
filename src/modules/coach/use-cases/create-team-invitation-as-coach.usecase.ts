import { Injectable, NotFoundException } from '@nestjs/common';
import { TeamInvitationDetailDto } from '../../team-invitation/dto/team-invitation-detail.dto';
import { CreateTeamInvitationUseCase } from '../../team-invitation/use-cases/create-team-invitation.usecase';
import { TeamRepository } from '../../team/repositories/team.repository';
import { CreateCoachTeamInvitationDto } from '../dto/create-coach-team-invitation.dto';

@Injectable()
export class CreateTeamInvitationAsCoachUseCase {
  constructor(
    private readonly teamRepository: TeamRepository,
    private readonly createTeamInvitationUseCase: CreateTeamInvitationUseCase,
  ) {}

  async execute(
    coachProfileId: string,
    input: CreateCoachTeamInvitationDto,
  ): Promise<TeamInvitationDetailDto> {
    const team = await this.teamRepository.findByCoachId(coachProfileId);

    if (!team) {
      throw new NotFoundException('No team found for this coach');
    }

    return this.createTeamInvitationUseCase.execute({
      teamId: team.id,
      playerId: input.playerProfileId,
      message: input.message,
    });
  }
}
