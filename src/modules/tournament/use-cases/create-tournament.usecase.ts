import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { CreateTournamentDto } from '../dto/create-tournament.dto';
import { TournamentDetailDto } from '../dto/tournament-detail.dto';
import { Tournament } from '../entities/tournament.entity';
import { TournamentStatus } from '../enums/tournament-status.enum';
import { LeagueFormat } from '../enums/league-format.enum';
import { TournamentType } from '../enums/tournament-type.enum';
import { mapTournamentToDetailDto } from '../mappers/map-tournament-to-detail.mapper';
import { TournamentRepository } from '../repositories/tournament.repository';

@Injectable()
export class CreateTournamentUseCase {
  constructor(
    private readonly tournamentRepository: TournamentRepository,
    private readonly competitionOrganizerRepository: CompetitionOrganizerRepository,
  ) {}

  async execute(
    ownerUserId: string,
    input: CreateTournamentDto,
  ): Promise<TournamentDetailDto> {
    const organizer =
      await this.competitionOrganizerRepository.findByOwnerUserId(ownerUserId);

    if (!organizer) {
      throw new NotFoundException('Competition organizer not found');
    }

    const startDate = new Date(input.startDate);
    const endDate = new Date(input.endDate);

    if (endDate < startDate) {
      throw new BadRequestException('endDate must be greater than startDate');
    }

    const tournament = new Tournament();
    tournament.name = input.name;
    tournament.description = input.description;
    tournament.city = input.city;
    tournament.state = input.state;
    tournament.startDate = startDate;
    tournament.endDate = endDate;
    tournament.organizer = organizer;
    tournament.status = input.status ?? TournamentStatus.UPCOMING;
    tournament.type = input.type ?? TournamentType.LEAGUE;
    tournament.leagueFormat = input.leagueFormat ?? LeagueFormat.SINGLE_LEG;

    const saved = await this.tournamentRepository.create(tournament);

    return mapTournamentToDetailDto(saved);
  }
}
