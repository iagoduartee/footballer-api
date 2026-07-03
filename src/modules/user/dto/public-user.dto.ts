import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { UserDefaultRole } from '../enums/user-default-role.enum';

export class PublicUserDto {
  id: string;
  name: string;
  email: string;
  username: string | null;
  defaultRole: UserDefaultRole | null;
  /** ISO date `YYYY-MM-DD`. */
  birthdate: string;
  createdAt: Date | null;
  city: string | null;
  state: BrazilianState | null;
  about: string | null;
  isBanned: boolean;
}
