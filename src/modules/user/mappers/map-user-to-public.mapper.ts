import { PublicUserDto } from '../dto/public-user.dto';
import { User } from '../entities/user.entity';

export function mapUserToPublicDto(user: User): PublicUserDto {
  const dto = new PublicUserDto();
  dto.id = user.id;
  dto.name = user.name;
  dto.email = user.email;
  dto.username = user.username;
  dto.defaultRole = user.defaultRole;
  dto.birthdate =
    user.birthdate instanceof Date
      ? user.birthdate.toISOString().slice(0, 10)
      : String(user.birthdate).slice(0, 10);
  dto.createdAt = user.createdAt;
  dto.city = user.city;
  dto.state = user.state;
  dto.about = user.about;
  dto.isBanned = user.isBanned ?? false;
  return dto;
}
