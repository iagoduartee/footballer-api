import { Injectable, NotFoundException } from '@nestjs/common';
import { CoachProfileRepository } from '../../coach/repositories/coach-profile.repository';
import { TeamRepository } from '../../team/repositories/team.repository';
import { TeamRegistrationWithTournamentDetailDto } from '../dto/team-registration-with-tournament-detail.dto';
import { RegistrationStatus } from '../enums/registration-status.enum';
import { mapTeamRegistrationToWithTournamentDetailDto } from '../mappers/map-team-registration-to-with-tournament-detail.mapper';
import { TeamRegistrationRepository } from '../repositories/team-registration.repository';

@Injectable()
export class GetMyTeamRegistrationsAsCoachUseCase {
  constructor(
    private readonly coachProfileRepository: CoachProfileRepository,
    private readonly teamRepository: TeamRepository,
    private readonly teamRegistrationRepository: TeamRegistrationRepository,
  ) {}

  async executeByUserId(
    userId: string,
    status?: RegistrationStatus,
  ): Promise<TeamRegistrationWithTournamentDetailDto[]> {
    const coach = await this.coachProfileRepository.findByUserId(userId);
    if (!coach) {
      throw new NotFoundException('Coach profile not found');
    }
    const team = await this.teamRepository.findByCoachId(coach.id);
    if (!team) {
      throw new NotFoundException('No team found for this coach');
    }
    const registrations = await this.teamRegistrationRepository.findByTeamId(
      team.id,
      status,
    );
    return registrations.map((registration) =>
      mapTeamRegistrationToWithTournamentDetailDto(registration),
    );
  }
}
