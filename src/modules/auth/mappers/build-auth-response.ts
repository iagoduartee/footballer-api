import { JwtService } from '@nestjs/jwt';
import { PublicUserDto } from '../../user/dto/public-user.dto';
import { AuthLinkedProfilesDto } from '../dto/auth-linked-profiles.dto';
import { AuthResponseDto } from '../dto/auth-response.dto';

export async function buildAuthResponse(
  jwtService: JwtService,
  user: PublicUserDto,
  profiles: AuthLinkedProfilesDto,
): Promise<AuthResponseDto> {
  const dto = new AuthResponseDto();
  dto.accessToken = await jwtService.signAsync({
    sub: user.id,
    email: user.email,
  });
  dto.user = user;
  dto.profiles = profiles;
  return dto;
}
