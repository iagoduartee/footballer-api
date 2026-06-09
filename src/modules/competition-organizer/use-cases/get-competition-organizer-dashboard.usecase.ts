import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchRepository } from '../../match/repositories/match.repository';
import { RegistrationStatus } from '../../team-registration/enums/registration-status.enum';
import { TeamRegistrationRepository } from '../../team-registration/repositories/team-registration.repository';
import { mapTournamentToDetailDto } from '../../tournament/mappers/map-tournament-to-detail.mapper';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';
import { CompetitionOrganizerDashboardDto } from '../dto/competition-organizer-dashboard.dto';
import { CompetitionOrganizer } from '../entities/competition-organizer.entity';
import { mapCompetitionOrganizerToDetailDto } from '../mappers/map-competition-organizer-to-detail.mapper';
import { mapTournamentToDashboardActiveDto } from '../mappers/map-tournament-to-dashboard-active.mapper';
import { CompetitionOrganizerRepository } from '../repositories/competition-organizer.repository';

const DASHBOARD_MATCHES_LIMIT = 3;

@Injectable()
export class GetCompetitionOrganizerDashboardUseCase {
  constructor(
    private readonly competitionOrganizerRepository: CompetitionOrganizerRepository,
    private readonly tournamentRepository: TournamentRepository,
    private readonly matchRepository: MatchRepository,
    private readonly teamRegistrationRepository: TeamRegistrationRepository,
  ) {}

  async execute(
    organizerId: string,
  ): Promise<CompetitionOrganizerDashboardDto> {
    const organizer =
      await this.competitionOrganizerRepository.findById(organizerId);

    if (!organizer) {
      throw new NotFoundException('Competition organizer not found');
    }

    return this.createDashboardDto(organizer.id, organizer);
  }

  async executeByOwnerUserId(
    userId: string,
  ): Promise<CompetitionOrganizerDashboardDto> {
    const organizer =
      await this.competitionOrganizerRepository.findByOwnerUserId(userId);

    if (!organizer) {
      throw new NotFoundException('Competition organizer not found');
    }

    return this.createDashboardDto(organizer.id, organizer);
  }

  private async createDashboardDto(
    organizerId: string,
    organizer: CompetitionOrganizer,
  ): Promise<CompetitionOrganizerDashboardDto> {
    const tournaments = await this.tournamentRepository.findByOrganizerId(
      organizerId,
    );
    const activeTournament =
      await this.tournamentRepository.findInProgressByOrganizerId(organizerId);
    const dto = new CompetitionOrganizerDashboardDto();
    dto.organizer = mapCompetitionOrganizerToDetailDto(organizer);
    dto.tournaments = tournaments.map((tournament) =>
      mapTournamentToDetailDto(tournament),
    );

    if (!activeTournament) {
      dto.activeTournament = null;
      return dto;
    }

    const [upcomingMatches, recentMatches, approvedTeamsMap] = await Promise.all([
      this.matchRepository.findUpcomingByTournamentId(
        activeTournament.id,
        DASHBOARD_MATCHES_LIMIT,
      ),
      this.matchRepository.findRecentByTournamentId(
        activeTournament.id,
        DASHBOARD_MATCHES_LIMIT,
      ),
      this.teamRegistrationRepository.countByTournamentIdsAndStatus(
        [activeTournament.id],
        RegistrationStatus.APPROVED,
      ),
    ]);
    const approvedTeams = approvedTeamsMap.get(activeTournament.id) ?? 0;
    dto.activeTournament = mapTournamentToDashboardActiveDto(
      activeTournament,
      upcomingMatches,
      recentMatches,
      approvedTeams,
    );
    return dto;
  }
}
