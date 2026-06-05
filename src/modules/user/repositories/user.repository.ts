import { User } from '../entities/user.entity';
import { UserDefaultRole } from '../enums/user-default-role.enum';

export abstract class UserRepository {
  abstract create(user: User): Promise<User>;
  abstract findByEmail(email: string): Promise<User | null>;
  abstract findByUsername(username: string): Promise<User | null>;
  abstract findById(id: string): Promise<User | null>;
  abstract setDefaultRoleIfMissing(
    id: string,
    defaultRole: UserDefaultRole,
  ): Promise<User | null>;
}