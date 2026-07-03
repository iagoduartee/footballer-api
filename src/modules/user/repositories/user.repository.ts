import { User } from '../entities/user.entity';
import { UserDefaultRole } from '../enums/user-default-role.enum';

export type UserListRow = {
  id: string;
  name: string;
  email: string;
  username: string | null;
  defaultRole: UserDefaultRole | null;
  isBanned: boolean;
  createdAt: Date | null;
};

export type PaginatedUsersResult = {
  items: UserListRow[];
  total: number;
};

export abstract class UserRepository {
  abstract create(user: User): Promise<User>;
  abstract findByEmail(email: string): Promise<User | null>;
  abstract findByUsername(username: string): Promise<User | null>;
  abstract findById(id: string): Promise<User | null>;
  abstract setDefaultRoleIfMissing(
    id: string,
    defaultRole: UserDefaultRole,
  ): Promise<User | null>;
  abstract setDefaultRole(
    id: string,
    defaultRole: UserDefaultRole,
  ): Promise<User | null>;
  abstract save(user: User): Promise<User>;
  abstract countAll(): Promise<number>;
  abstract listPaginated(
    page: number,
    limit: number,
    query?: string,
  ): Promise<PaginatedUsersResult>;
}