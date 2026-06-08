import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { TournamentRankingsDto } from '../dto/tournament-rankings.dto';
import { mapTournamentRankingRowToDto } from '../mappers/map-tournament-ranking-row-to-dto';
import { TournamentRepository } from '../repositories/tournament.repository';

const TOURNAMENT_RANKING_LIMIT = 10;

@Injectable()
export class GetTournamentRankingsUseCase {
  constructor(
    private readonly tournamentRepository: TournamentRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
  ) {}

  async execute(tournamentId: string): Promise<TournamentRankingsDto> {
    const tournament = await this.tournamentRepository.findById(tournamentId);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }
    const [scorers, assists, mvps, ratings] = await Promise.all([
      this.matchPlayerStatRepository.findTopScorersByTournamentId(
        tournamentId,
        TOURNAMENT_RANKING_LIMIT,
      ),
      this.matchPlayerStatRepository.findTopAssistsByTournamentId(
        tournamentId,
        TOURNAMENT_RANKING_LIMIT,
      ),
      this.matchPlayerStatRepository.findTopMvpsByTournamentId(
        tournamentId,
        TOURNAMENT_RANKING_LIMIT,
      ),
      this.matchPlayerStatRepository.findTopRatingsByTournamentId(
        tournamentId,
        TOURNAMENT_RANKING_LIMIT,
      ),
    ]);
    const dto = new TournamentRankingsDto();
    dto.scorers = scorers.map(mapTournamentRankingRowToDto);
    dto.assists = assists.map(mapTournamentRankingRowToDto);
    dto.mvps = mvps.map(mapTournamentRankingRowToDto);
    dto.ratings = ratings.map(mapTournamentRankingRowToDto);
    return dto;
  }
}
