import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TeamRepository } from '../../team/repositories/team.repository';
import { TournamentStatus } from '../../tournament/enums/tournament-status.enum';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';
import { TeamRegistrationDetailDto } from '../dto/team-registration-detail.dto';
import { RegistrationStatus } from '../enums/registration-status.enum';
import { TeamRegistration } from '../entities/team-registration.entity';
import { mapTeamRegistrationToDetailDto } from '../mappers/map-team-registration-to-detail.mapper';
import { TeamRegistrationRepository } from '../repositories/team-registration.repository';

@Injectable()
export class CreateTeamRegistrationUseCase {
  constructor(
    private readonly teamRegistrationRepository: TeamRegistrationRepository,
    private readonly tournamentRepository: TournamentRepository,
    private readonly teamRepository: TeamRepository,
  ) {}

  async execute(
    teamId: string,
    tournamentId: string,
  ): Promise<TeamRegistrationDetailDto> {
    const tournament = await this.tournamentRepository.findById(tournamentId);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }
    if (tournament.status !== TournamentStatus.UPCOMING) {
      throw new BadRequestException(
        'Registrations are only allowed for upcoming tournaments',
      );
    }
    const team = await this.teamRepository.findById(teamId);
    if (!team) {
      throw new NotFoundException('Team not found');
    }
    const existing =
      await this.teamRegistrationRepository.findByTeamIdAndTournamentId(
        teamId,
        tournamentId,
      );
    if (existing) {
      throw new ConflictException(
        'Team already has a registration for this tournament',
      );
    }
    const registration = new TeamRegistration();
    registration.tournament = tournament;
    registration.team = team;
    registration.status = RegistrationStatus.PENDING;
    const saved = await this.teamRegistrationRepository.create(registration);
    return mapTeamRegistrationToDetailDto(saved);
  }
}
