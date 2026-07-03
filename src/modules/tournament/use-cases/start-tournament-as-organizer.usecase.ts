import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { MatchRepository } from '../../match/repositories/match.repository';
import { RegistrationStatus } from '../../team-registration/enums/registration-status.enum';
import { TeamRegistrationRepository } from '../../team-registration/repositories/team-registration.repository';
import { TournamentDetailDto } from '../dto/tournament-detail.dto';
import { TournamentStatus } from '../enums/tournament-status.enum';
import { TournamentType } from '../enums/tournament-type.enum';
import { mapTournamentToDetailDto } from '../mappers/map-tournament-to-detail.mapper';
import { TournamentRepository } from '../repositories/tournament.repository';
import { GenerateLeagueFixturesUseCase } from './generate-league-fixtures.usecase';

const MIN_APPROVED_TEAMS_TO_START = 2;
const MIN_MATCHES_TO_START = 1;

@Injectable()
export class StartTournamentAsOrganizerUseCase {
  constructor(
    private readonly competitionOrganizerRepository: CompetitionOrganizerRepository,
    private readonly tournamentRepository: TournamentRepository,
    private readonly teamRegistrationRepository: TeamRegistrationRepository,
    private readonly matchRepository: MatchRepository,
    private readonly generateLeagueFixturesUseCase: GenerateLeagueFixturesUseCase,
  ) {}

  async executeByUserId(
    userId: string,
    tournamentId: string,
  ): Promise<TournamentDetailDto> {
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
        'You can only start your own tournaments',
      );
    }
    if (tournament.status !== TournamentStatus.UPCOMING) {
      throw new BadRequestException('Only upcoming tournaments can be started');
    }
    const approvedTeams =
      await this.teamRegistrationRepository.findByTournamentId(
        tournamentId,
        RegistrationStatus.APPROVED,
      );
    if (approvedTeams.length < MIN_APPROVED_TEAMS_TO_START) {
      throw new BadRequestException(
        'At least two approved teams are required to start the tournament',
      );
    }
    if (tournament.type === TournamentType.LEAGUE) {
      await this.generateLeagueFixturesUseCase.execute(tournament);
    } else {
      const matchCount = await this.matchRepository.countByTournamentIds([
        tournamentId,
      ]);
      const totalMatches = matchCount.get(tournamentId) ?? 0;
      if (totalMatches < MIN_MATCHES_TO_START) {
        throw new BadRequestException(
          'At least one scheduled match is required to start the tournament',
        );
      }
    }
    tournament.status = TournamentStatus.IN_PROGRESS;
    tournament.startedAt = new Date();
    const saved = await this.tournamentRepository.save(tournament);
    return mapTournamentToDetailDto(saved);
  }
}
