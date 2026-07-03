import { AuthLinkedProfilesDto } from '../../auth/dto/auth-linked-profiles.dto';
import { PublicUserDto } from '../../user/dto/public-user.dto';

export class AdminUserDetailDto {
  user: PublicUserDto;
  profiles: AuthLinkedProfilesDto;
}
