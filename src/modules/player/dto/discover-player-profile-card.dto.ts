import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';

export class DiscoverPlayerProfileCardDto {
  id: string;
  name: string;
  position: string | null;
  averageRating: number | null;
  totalGoals: number;
  totalAssists: number;
  mvpCount: number;
  teamName: string | null;
  age: number;
  city: string | null;
  state: BrazilianState | null;
  isAvailableForOffers: boolean;
}
