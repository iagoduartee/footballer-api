import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { TournamentAward } from '../entities/tournament-award.entity';
import { TournamentAwardType } from '../enums/tournament-award-type.enum';
import { TournamentAwardRepository } from '../repositories/tournament-award.repository';
import { TournamentRepository } from '../repositories/tournament.repository';

export type GeneratedTournamentAward = {
  award: TournamentAward;
  teamId: string;
  teamName: string;
  statValue: number | null;
};

@Injectable()
export class GenerateTournamentAwardsUseCase {
  constructor(
    private readonly tournamentRepository: TournamentRepository,
    private readonly tournamentAwardRepository: TournamentAwardRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
  ) {}

  async execute(input: {
    tournamentId: string;
    bestPlayerId: string;
  }): Promise<GeneratedTournamentAward[]> {
    const tournament = await this.tournamentRepository.findById(input.tournamentId);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }
    const existing = await this.tournamentAwardRepository.findByTournamentId(
      input.tournamentId,
    );
    if (existing.length > 0) {
      return this.mapExistingAwards(existing);
    }
    const hasPlayed = await this.matchPlayerStatRepository.hasPlayerPlayedInTournament(
      input.bestPlayerId,
      input.tournamentId,
    );
    if (!hasPlayed) {
      throw new BadRequestException(
        'Best player must have participated in at least one finished match in this tournament',
      );
    }
    const [topScorer, topAssist, bestPlayerTeam] = await Promise.all([
      this.matchPlayerStatRepository.findTopScorersByTournamentId(input.tournamentId, 1),
      this.matchPlayerStatRepository.findTopAssistsByTournamentId(input.tournamentId, 1),
      this.matchPlayerStatRepository.findPlayerTeamInTournament(
        input.bestPlayerId,
        input.tournamentId,
      ),
    ]);
    if (!bestPlayerTeam) {
      throw new BadRequestException('Best player team could not be resolved for this tournament');
    }
    const awardsToCreate: TournamentAward[] = [];
    const metadata: Array<{
      teamId: string;
      teamName: string;
      statValue: number | null;
    }> = [];
    const bestPlayerAward = new TournamentAward();
    bestPlayerAward.tournament = tournament;
    bestPlayerAward.player = { id: input.bestPlayerId } as PlayerProfile;
    bestPlayerAward.type = TournamentAwardType.BEST_PLAYER;
    awardsToCreate.push(bestPlayerAward);
    metadata.push({
      teamId: bestPlayerTeam.teamId,
      teamName: bestPlayerTeam.teamName,
      statValue: null,
    });
    if (topScorer.length > 0) {
      const topScorerAward = new TournamentAward();
      topScorerAward.tournament = tournament;
      topScorerAward.player = { id: topScorer[0].playerId } as PlayerProfile;
      topScorerAward.type = TournamentAwardType.TOP_SCORER;
      awardsToCreate.push(topScorerAward);
      metadata.push({
        teamId: topScorer[0].teamId,
        teamName: topScorer[0].teamName,
        statValue: topScorer[0].value,
      });
    }
    if (topAssist.length > 0) {
      const topAssistAward = new TournamentAward();
      topAssistAward.tournament = tournament;
      topAssistAward.player = { id: topAssist[0].playerId } as PlayerProfile;
      topAssistAward.type = TournamentAwardType.TOP_ASSIST;
      awardsToCreate.push(topAssistAward);
      metadata.push({
        teamId: topAssist[0].teamId,
        teamName: topAssist[0].teamName,
        statValue: topAssist[0].value,
      });
    }
    await this.tournamentAwardRepository.createMany(awardsToCreate);
    const metadataByType = new Map(
      awardsToCreate.map((award, index) => [award.type, metadata[index]]),
    );
    const withRelations = await this.tournamentAwardRepository.findByTournamentId(
      input.tournamentId,
    );
    return withRelations.map((award) => {
      const meta = metadataByType.get(award.type);
      return {
        award,
        teamId: meta?.teamId ?? '',
        teamName: meta?.teamName ?? '',
        statValue: meta?.statValue ?? null,
      };
    });
  }

  private async mapExistingAwards(
    awards: TournamentAward[],
  ): Promise<GeneratedTournamentAward[]> {
    const tournamentId = awards[0]?.tournament.id;
    if (!tournamentId) {
      return [];
    }
    const [topScorer, topAssist] = await Promise.all([
      this.matchPlayerStatRepository.findTopScorersByTournamentId(tournamentId, 1),
      this.matchPlayerStatRepository.findTopAssistsByTournamentId(tournamentId, 1),
    ]);
    const statByType: Partial<Record<TournamentAwardType, number | null>> = {
      [TournamentAwardType.BEST_PLAYER]: null,
      [TournamentAwardType.TOP_SCORER]: topScorer[0]?.value ?? null,
      [TournamentAwardType.TOP_ASSIST]: topAssist[0]?.value ?? null,
    };
    const teamByType: Partial<
      Record<TournamentAwardType, { teamId: string; teamName: string }>
    > = {
      [TournamentAwardType.TOP_SCORER]: topScorer[0]
        ? { teamId: topScorer[0].teamId, teamName: topScorer[0].teamName }
        : undefined,
      [TournamentAwardType.TOP_ASSIST]: topAssist[0]
        ? { teamId: topAssist[0].teamId, teamName: topAssist[0].teamName }
        : undefined,
    };
    const mapped: GeneratedTournamentAward[] = [];
    for (const award of awards) {
      let team = teamByType[award.type];
      if (!team) {
        const resolved = await this.matchPlayerStatRepository.findPlayerTeamInTournament(
          award.player.id,
          tournamentId,
        );
        team = resolved ?? { teamId: '', teamName: '' };
      }
      mapped.push({
        award,
        teamId: team.teamId,
        teamName: team.teamName,
        statValue: statByType[award.type] ?? null,
      });
    }
    return mapped;
  }
}
