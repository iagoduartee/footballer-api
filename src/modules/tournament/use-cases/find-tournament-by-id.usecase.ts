import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchRepository } from '../../match/repositories/match.repository';
import { RegistrationStatus } from '../../team-registration/enums/registration-status.enum';
import { TeamRegistrationRepository } from '../../team-registration/repositories/team-registration.repository';
import { TournamentDetailWithParticipatingTeamsDto } from '../dto/tournament-detail-with-participating-teams.dto';
import { mapTournamentToDetailWithParticipatingTeamsDto } from '../mappers/map-tournament-to-detail-with-participating-teams.mapper';
import { TournamentRepository } from '../repositories/tournament.repository';

@Injectable()
export class FindTournamentByIdUseCase {
  constructor(
    private readonly tournamentRepository: TournamentRepository,
    private readonly teamRegistrationRepository: TeamRegistrationRepository,
    private readonly matchRepository: MatchRepository,
  ) {}

  async execute(id: string): Promise<TournamentDetailWithParticipatingTeamsDto> {
    const tournament = await this.tournamentRepository.findById(id);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }
    const approvedRegistrations =
      await this.teamRegistrationRepository.findByTournamentId(
        id,
        RegistrationStatus.APPROVED,
      );
    const matches = await this.matchRepository.findAllByTournamentId(id);
    return mapTournamentToDetailWithParticipatingTeamsDto(
      tournament,
      approvedRegistrations,
      matches,
    );
  }
}
