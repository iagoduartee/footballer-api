import { PublicUserDto } from '../../user/dto/public-user.dto';
import { AuthLinkedProfilesDto } from './auth-linked-profiles.dto';

export class AuthResponseDto {
  accessToken: string;
  user: PublicUserDto;
  profiles: AuthLinkedProfilesDto;
}
