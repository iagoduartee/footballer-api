import { Injectable, NotFoundException } from '@nestjs/common';
import { PublicUserDto } from '../dto/public-user.dto';
import { mapUserToPublicDto } from '../mappers/map-user-to-public.mapper';
import { UserRepository } from '../repositories/user.repository';

@Injectable()
export class FindUserByIdUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(id: string): Promise<PublicUserDto> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return mapUserToPublicDto(user);
  }
}
