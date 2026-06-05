import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';

export class GlobalSearchTeamResultDto {
  id: string;
  name: string;
  city: string | null;
  state: BrazilianState | null;
}
