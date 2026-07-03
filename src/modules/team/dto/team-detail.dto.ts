import { CoachProfileDetailDto } from '../../coach/dto/coach-profile-detail.dto';
import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { PublicUserDto } from '../../user/dto/public-user.dto';

export class TeamDetailDto {
  id: string;
  name: string;
  city: string | null;
  state: BrazilianState | null;
  about: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  accentColor: string | null;
  owner: PublicUserDto;
  coach: CoachProfileDetailDto;
}
