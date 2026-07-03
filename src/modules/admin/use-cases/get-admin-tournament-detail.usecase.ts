import { Injectable, NotFoundException } from '@nestjs/common';
import { TournamentDetailDto } from '../../tournament/dto/tournament-detail.dto';
import { mapTournamentToDetailDto } from '../../tournament/mappers/map-tournament-to-detail.mapper';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';

@Injectable()
export class GetAdminTournamentDetailUseCase {
  constructor(private readonly tournamentRepository: TournamentRepository) {}

  async execute(tournamentId: string): Promise<TournamentDetailDto> {
    const tournament = await this.tournamentRepository.findById(tournamentId);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }
    return mapTournamentToDetailDto(tournament);
  }
}
