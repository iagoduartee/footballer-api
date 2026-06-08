import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { MatchRepository } from '../../match/repositories/match.repository';
import {
  TournamentHighlightPlayerDto,
  TournamentHighlightTeamDto,
  TournamentHighlightsDto,
} from '../dto/tournament-highlights.dto';
import { TournamentRepository } from '../repositories/tournament.repository';
import { GetTournamentRankingsUseCase } from './get-tournament-rankings.usecase';

@Injectable()
export class GetTournamentHighlightsUseCase {
  constructor(
    private readonly tournamentRepository: TournamentRepository,
    private readonly matchRepository: MatchRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
    private readonly getTournamentRankingsUseCase: GetTournamentRankingsUseCase,
  ) {}

  async execute(tournamentId: string): Promise<TournamentHighlightsDto> {
    const tournament = await this.tournamentRepository.findById(tournamentId);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }
    const [rankings, latestMvp, topPerformance, matches] = await Promise.all([
      this.getTournamentRankingsUseCase.execute(tournamentId),
      this.matchPlayerStatRepository.findLatestMvpByTournamentId(tournamentId),
      this.matchPlayerStatRepository.findTopPerformanceByTournamentId(tournamentId),
      this.matchRepository.findAllByTournamentId(tournamentId),
    ]);
    const dto = new TournamentHighlightsDto();
    dto.hotPlayer =
      rankings.ratings[0] ?? rankings.scorers[0] ?? null;
    dto.latestMvp = latestMvp ? this.mapHighlightPlayer(latestMvp) : null;
    dto.topPerformance = topPerformance
      ? this.mapHighlightPlayer(topPerformance)
      : null;
    dto.mostActiveTeam = this.resolveMostActiveTeam(matches);
    return dto;
  }

  private mapHighlightPlayer(
    row: {
      playerId: string;
      playerName: string;
      teamId: string;
      teamName: string;
      rating: number;
      matchLabel: string;
      occurredAt: Date;
    },
  ): TournamentHighlightPlayerDto {
    const dto = new TournamentHighlightPlayerDto();
    dto.playerId = row.playerId;
    dto.playerName = row.playerName;
    dto.teamId = row.teamId;
    dto.teamName = row.teamName;
    dto.rating = row.rating;
    dto.matchLabel = row.matchLabel;
    dto.occurredAt = row.occurredAt.toISOString();
    return dto;
  }

  private resolveMostActiveTeam(
    matches: Awaited<ReturnType<MatchRepository['findAllByTournamentId']>>,
  ): TournamentHighlightTeamDto | null {
    const counts = new Map<string, { teamId: string; teamName: string; count: number }>();
    for (const match of matches) {
      this.incrementTeamCount(counts, match.teamA.id, match.teamA.name);
      this.incrementTeamCount(counts, match.teamB.id, match.teamB.name);
    }
    const mostActive = [...counts.values()].sort((a, b) => b.count - a.count)[0];
    if (!mostActive || mostActive.count === 0) {
      return null;
    }
    const dto = new TournamentHighlightTeamDto();
    dto.teamId = mostActive.teamId;
    dto.teamName = mostActive.teamName;
    dto.matchCount = mostActive.count;
    return dto;
  }

  private incrementTeamCount(
    counts: Map<string, { teamId: string; teamName: string; count: number }>,
    teamId: string,
    teamName: string,
  ): void {
    const current = counts.get(teamId) ?? { teamId, teamName, count: 0 };
    current.count += 1;
    counts.set(teamId, current);
  }
}
