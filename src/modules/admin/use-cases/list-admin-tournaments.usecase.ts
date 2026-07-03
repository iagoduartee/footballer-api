import { Injectable } from '@nestjs/common';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';
import { ListAdminTournamentsQueryDto } from '../dto/list-admin-tournaments-query.dto';
import { PaginatedAdminTournamentsDto } from '../dto/paginated-admin-tournaments.dto';
import { mapTournamentListRowToAdminTournamentListItemDto } from '../mappers/map-tournament-list-row-to-admin-tournament-list-item.mapper';

@Injectable()
export class ListAdminTournamentsUseCase {
  constructor(private readonly tournamentRepository: TournamentRepository) {}

  async execute(
    query: ListAdminTournamentsQueryDto,
  ): Promise<PaginatedAdminTournamentsDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const result = await this.tournamentRepository.listPaginated(
      page,
      limit,
      query.status,
    );

    const dto = new PaginatedAdminTournamentsDto();
    dto.items = result.items.map(mapTournamentListRowToAdminTournamentListItemDto);
    dto.total = result.total;
    dto.page = page;
    dto.limit = limit;
    return dto;
  }
}
