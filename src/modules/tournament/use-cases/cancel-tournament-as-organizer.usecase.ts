import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { MatchRepository } from '../../match/repositories/match.repository';
import { TournamentDetailDto } from '../dto/tournament-detail.dto';
import { TournamentStatus } from '../enums/tournament-status.enum';
import { mapTournamentToDetailDto } from '../mappers/map-tournament-to-detail.mapper';
import { TournamentRepository } from '../repositories/tournament.repository';

@Injectable()
export class CancelTournamentAsOrganizerUseCase {
  constructor(
    private readonly competitionOrganizerRepository: CompetitionOrganizerRepository,
    private readonly tournamentRepository: TournamentRepository,
    private readonly matchRepository: MatchRepository,
  ) {}

  async executeByUserId(
    userId: string,
    tournamentId: string,
  ): Promise<TournamentDetailDto> {
    const organizer =
      await this.competitionOrganizerRepository.findByOwnerUserId(userId);
    if (!organizer) {
      throw new NotFoundException('Competition organizer not found');
    }
    const tournament = await this.tournamentRepository.findById(tournamentId);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }
    if (tournament.organizer.id !== organizer.id) {
      throw new ForbiddenException(
        'You can only cancel your own tournaments',
      );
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
