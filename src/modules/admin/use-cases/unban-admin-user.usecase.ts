import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PublicUserDto } from '../../user/dto/public-user.dto';
import { mapUserToPublicDto } from '../../user/mappers/map-user-to-public.mapper';
import { UserRepository } from '../../user/repositories/user.repository';

@Injectable()
export class UnbanAdminUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(targetUserId: string): Promise<PublicUserDto> {
    const user = await this.userRepository.findById(targetUserId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.isBanned) {
      throw new BadRequestException('User is not deactivated');
    }

    user.isBanned = false;
    const saved = await this.userRepository.save(user);
    return mapUserToPublicDto(saved);
  }
}
