import { AdminTournamentListItemDto } from './admin-tournament-list-item.dto';

export class PaginatedAdminTournamentsDto {
  items: AdminTournamentListItemDto[];
  total: number;
  page: number;
  limit: number;
}
