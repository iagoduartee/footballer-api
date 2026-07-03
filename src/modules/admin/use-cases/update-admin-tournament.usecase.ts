import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TournamentDetailDto } from '../../tournament/dto/tournament-detail.dto';
import { TournamentStatus } from '../../tournament/enums/tournament-status.enum';
import { mapTournamentToDetailDto } from '../../tournament/mappers/map-tournament-to-detail.mapper';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';
import { UpdateAdminTournamentDto } from '../dto/update-admin-tournament.dto';

@Injectable()
export class UpdateAdminTournamentUseCase {
  constructor(private readonly tournamentRepository: TournamentRepository) {}

  async execute(
    tournamentId: string,
    input: UpdateAdminTournamentDto,
  ): Promise<TournamentDetailDto> {
    const tournament = await this.tournamentRepository.findById(tournamentId);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }

    if (tournament.status !== TournamentStatus.UPCOMING) {
      throw new BadRequestException(
        'Only upcoming tournaments can be edited',
      );
    }

    if (input.name !== undefined) tournament.name = input.name;
    if (input.description !== undefined) tournament.description = input.description;
    if (input.city !== undefined) tournament.city = input.city;
    if (input.state !== undefined) tournament.state = input.state;
    if (input.startDate !== undefined) {
      tournament.startDate = new Date(input.startDate);
    }
    if (input.endDate !== undefined) {
      tournament.endDate = new Date(input.endDate);
    }

    if (tournament.endDate.getTime() < tournament.startDate.getTime()) {
      throw new BadRequestException('End date must be on or after start date');
    }

    const saved = await this.tournamentRepository.save(tournament);
    return mapTournamentToDetailDto(saved);
  }
}
