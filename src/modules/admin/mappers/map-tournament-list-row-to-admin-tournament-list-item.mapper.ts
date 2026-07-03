import { AdminTournamentListItemDto } from '../dto/admin-tournament-list-item.dto';
import { TournamentListRow } from '../../tournament/repositories/tournament.repository';

export function mapTournamentListRowToAdminTournamentListItemDto(
  row: TournamentListRow,
): AdminTournamentListItemDto {
  const dto = new AdminTournamentListItemDto();
  dto.id = row.id;
  dto.name = row.name;
  dto.city = row.city;
  dto.state = row.state;
  dto.status = row.status;
  dto.organizerId = row.organizerId;
  dto.organizerName = row.organizerName;
  dto.createdAt =
    row.createdAt instanceof Date
      ? row.createdAt.toISOString()
      : new Date(row.createdAt).toISOString();
  return dto;
}
