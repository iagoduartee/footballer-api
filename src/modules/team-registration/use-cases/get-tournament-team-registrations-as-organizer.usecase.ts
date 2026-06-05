import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';
import { TeamRegistrationWithTeamDetailDto } from '../dto/team-registration-with-team-detail.dto';
import { RegistrationStatus } from '../enums/registration-status.enum';
import { mapTeamRegistrationToWithTeamDetailDto } from '../mappers/map-team-registration-to-with-team-detail.mapper';
import { TeamRegistrationRepository } from '../repositories/team-registration.repository';

@Injectable()
export class GetTournamentTeamRegistrationsAsOrganizerUseCase {
  constructor(
    private readonly competitionOrganizerRepository: CompetitionOrganizerRepository,
    private readonly tournamentRepository: TournamentRepository,
    private readonly teamRegistrationRepository: TeamRegistrationRepository,
  ) {}

  async executeByUserId(
    userId: string,
    tournamentId: string,
    status?: RegistrationStatus,
  ): Promise<TeamRegistrationWithTeamDetailDto[]> {
    const organizer =
      await this.competitionOrganizerRepository.findByOwnerUserId(userId);
    if (!organizer) {
      throw new NotFoundException('Competition organizer not found');
    }
    const tournament = await this.tournamentRepository.findById(tournamentId);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }
    if (tournament.organizer.id !== organizer.id) {
      throw new ForbiddenException(
        'You can only view registrations for your own tournaments',
      );
    }
    const registrations =
      await this.teamRegistrationRepository.findByTournamentId(
        tournamentId,
        status,
      );
    return registrations.map((registration) =>
      mapTeamRegistrationToWithTeamDetailDto(registration),
    );
  }
}
