import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { TournamentPlayerParticipantDto } from '../dto/tournament-player-participant.dto';
import { TournamentRepository } from '../repositories/tournament.repository';

@Injectable()
export class GetTournamentPlayerParticipantsUseCase {
  constructor(
    private readonly tournamentRepository: TournamentRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
  ) {}

  async execute(tournamentId: string): Promise<TournamentPlayerParticipantDto[]> {
    const tournament = await this.tournamentRepository.findById(tournamentId);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }
    const rows =
      await this.matchPlayerStatRepository.findDistinctPlayersByTournamentId(tournamentId);
    return rows.map((row) => {
      const dto = new TournamentPlayerParticipantDto();
      dto.playerId = row.playerId;
      dto.playerName = row.playerName;
      dto.teamId = row.teamId;
      dto.teamName = row.teamName;
      return dto;
    });
  }
}
