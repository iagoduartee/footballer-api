import { CoachProfileDetailDto } from '../../coach/dto/coach-profile-detail.dto';
import { PublicUserDto } from '../../user/dto/public-user.dto';

export class TeamDetailDto {
  id: string;
  name: string;
  owner: PublicUserDto;
  coach: CoachProfileDetailDto;
}
