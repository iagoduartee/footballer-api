import { Injectable } from '@nestjs/common';
import { PlayerTournamentAwardDto } from '../../player/dto/player-tournament-award.dto';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { TournamentAwardType } from '../enums/tournament-award-type.enum';
import { TournamentAwardRepository } from '../repositories/tournament-award.repository';
import { buildTournamentAwardStatValues } from '../utils/build-tournament-award-stat-values';
import { resolveTournamentAwardStatValue } from '../mappers/map-tournament-award-to-dto.mapper';

@Injectable()
export class GetPlayerTournamentAwardsUseCase {
  constructor(
    private readonly tournamentAwardRepository: TournamentAwardRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
  ) {}

  async execute(playerId: string): Promise<PlayerTournamentAwardDto[]> {
    const awards = await this.tournamentAwardRepository.findByPlayerId(playerId);
    const mapped: PlayerTournamentAwardDto[] = [];
    for (const award of awards) {
      const tournamentId = award.tournament.id;
      const [topScorer, topAssist] = await Promise.all([
        this.matchPlayerStatRepository.findTopScorersByTournamentId(tournamentId, 1),
        this.matchPlayerStatRepository.findTopAssistsByTournamentId(tournamentId, 1),
      ]);
      const statValues = buildTournamentAwardStatValues({
        topScorerValue: topScorer[0]?.value ?? null,
        topAssistValue: topAssist[0]?.value ?? null,
      });
      const dto = new PlayerTournamentAwardDto();
      dto.type = award.type;
      dto.tournamentId = tournamentId;
      dto.tournamentName = award.tournament.name;
      dto.statValue = resolveTournamentAwardStatValue(
        award.type as TournamentAwardType,
        statValues,
      );
      dto.createdAt = award.createdAt.toISOString();
      mapped.push(dto);
    }
    return mapped;
  }
}
