import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { CreateMatchEvaluationsForFinishedMatchUseCase } from '../../match-evaluation/use-cases/create-match-evaluations-for-finished-match.usecase';
import { CreateMatchEventsForFinishedMatchUseCase } from '../../match-event/use-cases/create-match-events-for-finished-match.usecase';
import { validatePlayerStatsMatchEvents } from '../../match-event/utils/validate-player-stats-match-events';
import { CreateMatchPlayerStatsForFinishedMatchUseCase } from '../../match-player-stats/use-cases/create-match-player-stats-for-finished-match.usecase';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { assertTournamentAllowsMatchFinalization } from '../../tournament/utils/tournament-lifecycle.util';
import { FinalizeMatchAsOrganizerDto } from '../dto/finalize-match-as-organizer.dto';
import { MatchDetailDto } from '../dto/match-detail.dto';
import { MatchStatus } from '../enums/match-status.enum';
import { mapMatchToDetailDto } from '../mappers/map-match-to-detail.mapper';
import { MatchRepository } from '../repositories/match.repository';
import { FinalizeMatchPersistenceOptions } from '../types/finalize-match-persistence-options';
import { matchesFinalizeMatchPayload } from '../utils/matches-finalize-match-payload';

/**
 * Finalizes a match for the tournament organizer.
 * Safe to retry with the same body when the match is already FINISHED (idempotent).
 */
@Injectable()
export class FinalizeMatchAsOrganizerUseCase {
  constructor(
    private readonly competitionOrganizerRepository: CompetitionOrganizerRepository,
    private readonly matchRepository: MatchRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
    private readonly createMatchPlayerStatsForFinishedMatchUseCase: CreateMatchPlayerStatsForFinishedMatchUseCase,
    private readonly createMatchEvaluationsForFinishedMatchUseCase: CreateMatchEvaluationsForFinishedMatchUseCase,
    private readonly createMatchEventsForFinishedMatchUseCase: CreateMatchEventsForFinishedMatchUseCase,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async executeByUserId(
    userId: string,
    matchId: string,
    input: FinalizeMatchAsOrganizerDto,
  ): Promise<MatchDetailDto> {
    const organizer =
      await this.competitionOrganizerRepository.findByOwnerUserId(userId);
    if (!organizer) {
      throw new NotFoundException('Competition organizer not found');
    }
    const match = await this.matchRepository.findById(matchId);
    if (!match) {
      throw new NotFoundException('Match not found');
    }
    if (match.tournament.organizer.id !== organizer.id) {
      throw new ForbiddenException(
        'You can only finalize matches from your own tournaments',
      );
    }
    assertTournamentAllowsMatchFinalization(match.tournament.status);
    this.assertSingleMvp(input);
    this.assertPlayerStatsMatchEvents(match, input);
    if (match.status === MatchStatus.FINISHED) {
      await this.assertIdempotentReplayOrThrow(matchId, match, input);
      await this.persistFinalizationInTransaction(matchId, input);
      return this.loadMatchDetailDto(matchId);
    }
    if (match.status !== MatchStatus.CREATED) {
      throw new BadRequestException('Only created matches can be finalized');
    }
    match.teamAScore = input.teamAScore;
    match.teamBScore = input.teamBScore;
    match.status = MatchStatus.FINISHED;
    if (!match.matchDate) {
      match.matchDate = new Date();
    }
    await this.persistFinalizationInTransaction(matchId, input, match);
    return this.loadMatchDetailDto(matchId);
  }

  private async persistFinalizationInTransaction(
    matchId: string,
    input: FinalizeMatchAsOrganizerDto,
    matchToSave?: NonNullable<Awaited<ReturnType<MatchRepository['findById']>>>,
  ): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const options: FinalizeMatchPersistenceOptions = { manager };
      if (matchToSave) {
        await this.matchRepository.save(matchToSave, options);
      }
      await this.completeFinalizationSideEffects(matchId, input, options);
    });
  }

  private async assertIdempotentReplayOrThrow(
    matchId: string,
    match: NonNullable<Awaited<ReturnType<MatchRepository['findById']>>>,
    input: FinalizeMatchAsOrganizerDto,
  ): Promise<void> {
    const existingStats =
      await this.matchPlayerStatRepository.findByMatchId(matchId);
    if (matchesFinalizeMatchPayload(match, existingStats, input)) {
      return;
    }
    throw new ConflictException(
      'Match was already finalized with different data',
    );
  }

  private async completeFinalizationSideEffects(
    matchId: string,
    input: FinalizeMatchAsOrganizerDto,
    options: FinalizeMatchPersistenceOptions,
  ): Promise<void> {
    await this.createMatchPlayerStatsForFinishedMatchUseCase.execute(
      matchId,
      input.playerStats,
      options,
    );
    await Promise.all([
      this.createMatchEvaluationsForFinishedMatchUseCase.execute(
        matchId,
        options,
      ),
      this.createMatchEventsForFinishedMatchUseCase.execute(
        matchId,
        input.events ?? [],
        options,
      ),
    ]);
  }

  private async loadMatchDetailDto(matchId: string): Promise<MatchDetailDto> {
    const match = await this.matchRepository.findById(matchId);
    if (!match) {
      throw new NotFoundException('Match not found');
    }
    return mapMatchToDetailDto(match);
  }

  private assertPlayerStatsMatchEvents(
    match: NonNullable<Awaited<ReturnType<MatchRepository['findById']>>>,
    input: FinalizeMatchAsOrganizerDto,
  ): void {
    validatePlayerStatsMatchEvents({
      playerStats: input.playerStats,
      events: input.events ?? [],
      teamAId: match.teamA.id,
      teamBId: match.teamB.id,
      rosterPlayerIds: new Set(
        input.playerStats.map((playerStat) => playerStat.playerId),
      ),
    });
  }

  private assertSingleMvp(input: FinalizeMatchAsOrganizerDto): void {
    const mvpCount = input.playerStats.filter((stat) => stat.isMvp).length;
    if (mvpCount > 1) {
      throw new BadRequestException('Only one player can be marked as MVP');
    }
  }
}
