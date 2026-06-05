import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchRepository } from '../../match/repositories/match.repository';
import { RegistrationStatus } from '../../team-registration/enums/registration-status.enum';
import { TeamRegistrationRepository } from '../../team-registration/repositories/team-registration.repository';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';
import { OrganizerTournamentDetailDto } from '../dto/organizer-tournament-detail.dto';
import { mapTournamentToOrganizerDetailDto } from '../mappers/map-tournament-to-organizer-detail.dto';
import { CompetitionOrganizerRepository } from '../repositories/competition-organizer.repository';

@Injectable()
export class GetMyTournamentsUseCase {
  constructor(
    private readonly competitionOrganizerRepository: CompetitionOrganizerRepository,
    private readonly tournamentRepository: TournamentRepository,
    private readonly matchRepository: MatchRepository,
    private readonly teamRegistrationRepository: TeamRegistrationRepository,
  ) {}

  async execute(userId: string): Promise<OrganizerTournamentDetailDto[]> {
    const organizer =
      await this.competitionOrganizerRepository.findByOwnerUserId(userId);
    if (!organizer) {
      throw new NotFoundException('Competition organizer not found');
    }
    const tournaments = await this.tournamentRepository.findByOrganizerId(
      organizer.id,
    );
    if (tournaments.length === 0) {
      return [];
    }
    const tournamentIds = tournaments.map((tournament) => tournament.id);
    const [matchCounts, approvedTeamCounts] = await Promise.all([
      this.matchRepository.countByTournamentIds(tournamentIds),
      this.teamRegistrationRepository.countByTournamentIdsAndStatus(
        tournamentIds,
        RegistrationStatus.APPROVED,
      ),
    ]);
    return tournaments.map((tournament) =>
      mapTournamentToOrganizerDetailDto(tournament, {
        totalMatches: matchCounts.get(tournament.id) ?? 0,
        approvedTeams: approvedTeamCounts.get(tournament.id) ?? 0,
      }),
    );
  }
}
