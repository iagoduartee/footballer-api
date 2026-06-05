import { Injectable, NotFoundException } from '@nestjs/common';
import { CoachProfileRepository } from '../../coach/repositories/coach-profile.repository';
import { TeamRepository } from '../../team/repositories/team.repository';
import { TeamRegistrationDetailDto } from '../dto/team-registration-detail.dto';
import { CreateTeamRegistrationUseCase } from './create-team-registration.usecase';

@Injectable()
export class CreateTeamRegistrationAsCoachUseCase {
  constructor(
    private readonly coachProfileRepository: CoachProfileRepository,
    private readonly teamRepository: TeamRepository,
    private readonly createTeamRegistrationUseCase: CreateTeamRegistrationUseCase,
  ) {}

  async executeByUserId(
    userId: string,
    tournamentId: string,
  ): Promise<TeamRegistrationDetailDto> {
    const coach = await this.coachProfileRepository.findByUserId(userId);
    if (!coach) {
      throw new NotFoundException('Coach profile not found');
    }
    const team = await this.teamRepository.findByCoachId(coach.id);
    if (!team) {
      throw new NotFoundException('No team found for this coach');
    }
    return this.createTeamRegistrationUseCase.execute(team.id, tournamentId);
  }
}
