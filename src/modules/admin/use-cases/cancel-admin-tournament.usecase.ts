import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MatchRepository } from '../../match/repositories/match.repository';
import { TournamentDetailDto } from '../../tournament/dto/tournament-detail.dto';
import { TournamentStatus } from '../../tournament/enums/tournament-status.enum';
import { mapTournamentToDetailDto } from '../../tournament/mappers/map-tournament-to-detail.mapper';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';

@Injectable()
export class CancelAdminTournamentUseCase {
  constructor(
    private readonly tournamentRepository: TournamentRepository,
    private readonly matchRepository: MatchRepository,
  ) {}

  async execute(tournamentId: string): Promise<TournamentDetailDto> {
    const tournament = await this.tournamentRepository.findById(tournamentId);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }

    if (tournament.status === TournamentStatus.CANCELED) {
      return mapTournamentToDetailDto(tournament);
    }

    if (tournament.status === TournamentStatus.FINISHED) {
      throw new BadRequestException('Finished tournaments cannot be canceled');
    }

    if (
      tournament.status !== TournamentStatus.UPCOMING &&
      tournament.status !== TournamentStatus.IN_PROGRESS
    ) {
      throw new BadRequestException('This tournament cannot be canceled');
    }

    await this.matchRepository.cancelUnresolvedByTournamentId(tournamentId);
    tournament.status = TournamentStatus.CANCELED;
    const saved = await this.tournamentRepository.save(tournament);
    return mapTournamentToDetailDto(saved);
  }
}
