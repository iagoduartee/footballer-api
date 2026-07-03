import { AdminUserListItemDto } from './admin-user-list-item.dto';

export class PaginatedAdminUsersDto {
  items: AdminUserListItemDto[];
  total: number;
  page: number;
  limit: number;
}
