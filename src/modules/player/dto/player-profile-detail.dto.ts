import { PublicUserDto } from '../../user/dto/public-user.dto';

export class PlayerProfileDetailDto {
  id: string;
  position: string | null;
  foot: string | null;
  height: number | null;
  isAvailableForOffers: boolean;
  user: PublicUserDto;
}
