import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { TournamentAwardDto } from '../dto/tournament-award.dto';
import {
  mapTournamentAwardToDto,
  resolveTournamentAwardStatValue,
} from '../mappers/map-tournament-award-to-dto.mapper';
import { TournamentAwardType } from '../enums/tournament-award-type.enum';
import { TournamentAwardRepository } from '../repositories/tournament-award.repository';
import { TournamentRepository } from '../repositories/tournament.repository';
import { buildTournamentAwardStatValues } from '../utils/build-tournament-award-stat-values';

@Injectable()
export class GetTournamentAwardsUseCase {
  constructor(
    private readonly tournamentRepository: TournamentRepository,
    private readonly tournamentAwardRepository: TournamentAwardRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
  ) {}

  async execute(tournamentId: string): Promise<TournamentAwardDto[]> {
    const tournament = await this.tournamentRepository.findById(tournamentId);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }
    const awards = await this.tournamentAwardRepository.findByTournamentId(tournamentId);
    if (awards.length === 0) {
      return [];
    }
    const [topScorer, topAssist] = await Promise.all([
      this.matchPlayerStatRepository.findTopScorersByTournamentId(tournamentId, 1),
      this.matchPlayerStatRepository.findTopAssistsByTournamentId(tournamentId, 1),
    ]);
    const statValues = buildTournamentAwardStatValues({
      topScorerValue: topScorer[0]?.value ?? null,
      topAssistValue: topAssist[0]?.value ?? null,
    });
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
    const mapped: TournamentAwardDto[] = [];
    for (const award of awards) {
      let team = teamByType[award.type];
      if (!team) {
        const resolved = await this.matchPlayerStatRepository.findPlayerTeamInTournament(
          award.player.id,
          tournamentId,
        );
        team = resolved ?? { teamId: '', teamName: '' };
      }
      mapped.push(
        mapTournamentAwardToDto(award, {
          teamId: team.teamId,
          teamName: team.teamName,
          statValue: resolveTournamentAwardStatValue(award.type, statValues),
        }),
      );
    }
    return mapped;
  }
}
