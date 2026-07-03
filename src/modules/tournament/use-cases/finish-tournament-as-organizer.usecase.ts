import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { GenerateFeedEventForFinishedTournamentUseCase } from '../../feed/use-cases/generate-feed-event-for-finished-tournament.usecase';
import { GenerateFeedEventsForTournamentAwardsUseCase } from '../../feed/use-cases/generate-feed-events-for-tournament-awards.usecase';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { MatchRepository } from '../../match/repositories/match.repository';
import { TeamTitle } from '../../team/entities/team-title.entity';
import { TeamRepository } from '../../team/repositories/team.repository';
import { TeamTitleRepository } from '../../team/repositories/team-title.repository';
import { RegistrationStatus } from '../../team-registration/enums/registration-status.enum';
import { TeamRegistrationRepository } from '../../team-registration/repositories/team-registration.repository';
import { FinishTournamentAsOrganizerDto } from '../dto/finish-tournament-as-organizer.dto';
import { TournamentDetailDto } from '../dto/tournament-detail.dto';
import { TournamentStatus } from '../enums/tournament-status.enum';
import { TournamentType } from '../enums/tournament-type.enum';
import { mapTournamentToDetailDto } from '../mappers/map-tournament-to-detail.mapper';
import { TournamentRepository } from '../repositories/tournament.repository';
import { GenerateTournamentAwardsUseCase } from './generate-tournament-awards.usecase';
import { GetTournamentStandingsUseCase } from './get-tournament-standings.usecase';

@Injectable()
export class FinishTournamentAsOrganizerUseCase {
  constructor(
    private readonly competitionOrganizerRepository: CompetitionOrganizerRepository,
    private readonly tournamentRepository: TournamentRepository,
    private readonly teamRegistrationRepository: TeamRegistrationRepository,
    private readonly teamRepository: TeamRepository,
    private readonly teamTitleRepository: TeamTitleRepository,
    private readonly matchRepository: MatchRepository,
    private readonly generateFeedEventForFinishedTournamentUseCase: GenerateFeedEventForFinishedTournamentUseCase,
    private readonly generateTournamentAwardsUseCase: GenerateTournamentAwardsUseCase,
    private readonly generateFeedEventsForTournamentAwardsUseCase: GenerateFeedEventsForTournamentAwardsUseCase,
    private readonly getTournamentStandingsUseCase: GetTournamentStandingsUseCase,
  ) {}

  async executeByUserId(
    userId: string,
    tournamentId: string,
    input: FinishTournamentAsOrganizerDto,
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
        'You can only finish your own tournaments',
      );
    }
    if (tournament.status === TournamentStatus.FINISHED) {
      return this.loadFinishedTournamentDetail(tournamentId, input.championTeamId);
    }
    if (tournament.status !== TournamentStatus.IN_PROGRESS) {
      throw new BadRequestException('Only in-progress tournaments can be finished');
    }
    const pendingMatches =
      await this.matchRepository.countUnresolvedByTournamentId(tournamentId);
    if (pendingMatches > 0) {
      throw new BadRequestException(
        'All scheduled matches must be finished or cancelled before closing the tournament',
      );
    }
    const championTeamId = await this.resolveChampionTeamId(tournament, input);
    const championTeam = await this.teamRepository.findById(championTeamId);
    if (!championTeam) {
      throw new NotFoundException('Champion team not found');
    }
    await this.assertChampionIsApprovedParticipant(
      championTeamId,
      tournamentId,
    );
    const finishedAt = new Date();
    tournament.status = TournamentStatus.FINISHED;
    tournament.finishedAt = finishedAt;
    tournament.championTeam = championTeam;
    const saved = await this.tournamentRepository.save(tournament);
    await this.createTeamTitleIfMissing(championTeam, saved);
    await this.generateFeedEventForFinishedTournamentUseCase.execute({
      tournamentId: saved.id,
      tournamentName: saved.name,
      championTeam,
      finishedAt,
    });
    const awards = await this.generateTournamentAwardsUseCase.execute({
      tournamentId: saved.id,
      bestPlayerId: input.bestPlayerId,
    });
    await this.generateFeedEventsForTournamentAwardsUseCase.execute({
      tournamentId: saved.id,
      tournamentName: saved.name,
      finishedAt,
      awards,
    });
    return mapTournamentToDetailDto(saved);
  }

  private async resolveChampionTeamId(
    tournament: NonNullable<Awaited<ReturnType<TournamentRepository['findById']>>>,
    input: FinishTournamentAsOrganizerDto,
  ): Promise<string> {
    if (tournament.type === TournamentType.LEAGUE) {
      const standings = await this.getTournamentStandingsUseCase.execute(tournament.id);
      const leader = standings[0];
      if (!leader) {
        throw new BadRequestException(
          'Cannot determine champion without standings data',
        );
      }
      if (input.championTeamId && input.championTeamId !== leader.teamId) {
        throw new BadRequestException(
          'League champion is determined automatically from standings',
        );
      }
      return leader.teamId;
    }
    if (!input.championTeamId) {
      throw new BadRequestException('Champion team is required');
    }
    return input.championTeamId;
  }

  private async loadFinishedTournamentDetail(
    tournamentId: string,
    championTeamId?: string,
  ): Promise<TournamentDetailDto> {
    const tournament = await this.tournamentRepository.findById(tournamentId);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }
    if (!championTeamId || tournament.championTeam?.id === championTeamId) {
      return mapTournamentToDetailDto(tournament);
    }
    throw new BadRequestException('Tournament was already finished with a different champion');
  }

  private async assertChampionIsApprovedParticipant(
    teamId: string,
    tournamentId: string,
  ): Promise<void> {
    const registration =
      await this.teamRegistrationRepository.findByTeamIdAndTournamentId(
        teamId,
        tournamentId,
      );
    if (!registration || registration.status !== RegistrationStatus.APPROVED) {
      throw new BadRequestException(
        'Champion must be an approved participant in this tournament',
      );
    }
  }

  private async createTeamTitleIfMissing(
    championTeam: NonNullable<Awaited<ReturnType<TeamRepository['findById']>>>,
    tournament: NonNullable<Awaited<ReturnType<TournamentRepository['findById']>>>,
  ): Promise<void> {
    const existing = await this.teamTitleRepository.findByTournamentId(tournament.id);
    if (existing) {
      return;
    }
    const title = new TeamTitle();
    title.team = championTeam;
    title.tournament = tournament;
    await this.teamTitleRepository.create(title);
  }
}
