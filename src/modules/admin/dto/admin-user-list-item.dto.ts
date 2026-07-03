import { UserDefaultRole } from '../../user/enums/user-default-role.enum';

export class AdminUserListItemDto {
  id: string;
  name: string;
  email: string;
  username: string | null;
  defaultRole: UserDefaultRole | null;
  isBanned: boolean;
  /** ISO 8601. */
  createdAt: string | null;
}
