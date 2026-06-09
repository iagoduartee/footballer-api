import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CompetitionOrganizer } from '../../competition-organizer/entities/competition-organizer.entity';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { assertTournamentAllowsRegistrationChanges } from '../../tournament/utils/tournament-lifecycle.util';
import { TeamRegistrationDetailDto } from '../dto/team-registration-detail.dto';
import { RegistrationStatus } from '../enums/registration-status.enum';
import { mapTeamRegistrationToDetailDto } from '../mappers/map-team-registration-to-detail.mapper';
import { TeamRegistrationRepository } from '../repositories/team-registration.repository';

@Injectable()
export class ApproveTeamRegistrationUseCase {
  constructor(
    private readonly teamRegistrationRepository: TeamRegistrationRepository,
    private readonly competitionOrganizerRepository: CompetitionOrganizerRepository,
  ) {}

  async executeByUserId(
    userId: string,
    registrationId: string,
  ): Promise<TeamRegistrationDetailDto> {
    const organizer =
      await this.competitionOrganizerRepository.findByOwnerUserId(userId);
    if (!organizer) {
      throw new NotFoundException('Competition organizer not found');
    }
    return this.approveRegistration(registrationId, organizer);
  }

  private async approveRegistration(
    registrationId: string,
    organizer: CompetitionOrganizer,
  ): Promise<TeamRegistrationDetailDto> {
    const registration =
      await this.teamRegistrationRepository.findById(registrationId);
    if (!registration) {
      throw new NotFoundException('Team registration not found');
    }
    if (registration.tournament.organizer.id !== organizer.id) {
      throw new ForbiddenException(
        'You can only approve registrations for your own tournaments',
      );
    }
    assertTournamentAllowsRegistrationChanges(registration.tournament.status);
    if (registration.status !== RegistrationStatus.PENDING) {
      throw new BadRequestException(
        'Only pending registrations can be approved',
      );
    }
    registration.status = RegistrationStatus.APPROVED;
    const saved = await this.teamRegistrationRepository.save(registration);
    return mapTeamRegistrationToDetailDto(saved);
  }
}
