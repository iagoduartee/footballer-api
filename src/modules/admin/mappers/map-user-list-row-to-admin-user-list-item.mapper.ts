import { AdminUserListItemDto } from '../dto/admin-user-list-item.dto';
import { UserListRow } from '../../user/repositories/user.repository';

export function mapUserListRowToAdminUserListItemDto(
  row: UserListRow,
): AdminUserListItemDto {
  const dto = new AdminUserListItemDto();
  dto.id = row.id;
  dto.name = row.name;
  dto.email = row.email;
  dto.username = row.username;
  dto.defaultRole = row.defaultRole;
  dto.isBanned = row.isBanned;
  dto.createdAt = row.createdAt?.toISOString() ?? null;
  return dto;
}
