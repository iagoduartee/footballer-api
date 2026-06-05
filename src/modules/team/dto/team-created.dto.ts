import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';

export class TeamCreatedDto {
  id: string;
  name: string;
  city: string | null;
  state: BrazilianState | null;
  about: string | null;
  coachId: string;
  ownerUserId: string;
}
