import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PublicUserDto } from '../../user/dto/public-user.dto';
import { mapUserToPublicDto } from '../../user/mappers/map-user-to-public.mapper';
import { UserRepository } from '../../user/repositories/user.repository';

@Injectable()
export class BanAdminUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(actorUserId: string, targetUserId: string): Promise<PublicUserDto> {
    if (actorUserId === targetUserId) {
      throw new ForbiddenException('You cannot deactivate your own account');
    }

    const user = await this.userRepository.findById(targetUserId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.isBanned) {
      throw new BadRequestException('User is already deactivated');
    }

    user.isBanned = true;
    const saved = await this.userRepository.save(user);
    return mapUserToPublicDto(saved);
  }
}
