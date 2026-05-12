import { PublicUserDto } from '../../user/dto/public-user.dto';

export class CoachProfileDetailDto {
  id: string;
  licenseLevel: string | null;
  isAvailableForOffers: boolean;
  user: PublicUserDto;
}
