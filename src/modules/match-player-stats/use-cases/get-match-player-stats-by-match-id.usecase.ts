import { Injectable } from '@nestjs/common';
import { MatchPlayerStat } from '../entities/match-player-stat.entity';
import { MatchPlayerStatRepository } from '../repositories/match-player-stat.repository';

@Injectable()
export class GetMatchPlayerStatsByMatchIdUseCase {
  constructor(
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
  ) {}

  async execute(matchId: string): Promise<MatchPlayerStat[]> {
    return this.matchPlayerStatRepository.findByMatchId(matchId);
  }
}
