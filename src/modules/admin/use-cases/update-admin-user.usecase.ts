import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PublicUserDto } from '../../user/dto/public-user.dto';
import { UserDefaultRole } from '../../user/enums/user-default-role.enum';
import { mapUserToPublicDto } from '../../user/mappers/map-user-to-public.mapper';
import { UserRepository } from '../../user/repositories/user.repository';
import { UpdateAdminUserDto } from '../dto/update-admin-user.dto';

@Injectable()
export class UpdateAdminUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(
    actorUserId: string,
    targetUserId: string,
    input: UpdateAdminUserDto,
  ): Promise<PublicUserDto> {
    const user = await this.userRepository.findById(targetUserId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (input.email && input.email !== user.email) {
      const taken = await this.userRepository.findByEmail(input.email);
      if (taken && taken.id !== user.id) {
        throw new BadRequestException('Email already in use');
      }
      user.email = input.email;
    }

    if (input.username !== undefined && input.username !== user.username) {
      if (input.username) {
        const taken = await this.userRepository.findByUsername(input.username);
        if (taken && taken.id !== user.id) {
          throw new BadRequestException('Username already in use');
        }
      }
      user.username = input.username;
    }

    if (input.defaultRole !== undefined) {
      if (
        actorUserId === targetUserId &&
        input.defaultRole !== UserDefaultRole.PLATFORM_ADMIN
      ) {
        throw new ForbiddenException('You cannot remove your own admin role');
      }
      user.defaultRole = input.defaultRole;
    }

    if (input.name !== undefined) user.name = input.name;
    if (input.birthdate !== undefined) user.birthdate = new Date(input.birthdate);
    if (input.city !== undefined) user.city = input.city;
    if (input.state !== undefined) user.state = input.state;
    if (input.about !== undefined) user.about = input.about;

    const saved = await this.userRepository.save(user);
    return mapUserToPublicDto(saved);
  }
}
