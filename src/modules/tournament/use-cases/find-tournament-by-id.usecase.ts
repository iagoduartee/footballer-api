import { Injectable, NotFoundException } from '@nestjs/common';
import { TournamentDetailDto } from '../dto/tournament-detail.dto';
import { mapTournamentToDetailDto } from '../mappers/map-tournament-to-detail.mapper';
import { TournamentRepository } from '../repositories/tournament.repository';

@Injectable()
export class FindTournamentByIdUseCase {
  constructor(private readonly tournamentRepository: TournamentRepository) {}

  async execute(id: string): Promise<TournamentDetailDto> {
    const tournament = await this.tournamentRepository.findById(id);

    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }

    return mapTournamentToDetailDto(tournament);
  }
}
