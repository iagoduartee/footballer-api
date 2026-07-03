import { Injectable, NotFoundException } from '@nestjs/common';
import { GetUserLinkedProfilesUseCase } from '../../auth/use-cases/get-user-linked-profiles.usecase';
import { mapUserToPublicDto } from '../../user/mappers/map-user-to-public.mapper';
import { UserRepository } from '../../user/repositories/user.repository';
import { AdminUserDetailDto } from '../dto/admin-user-detail.dto';

@Injectable()
export class GetAdminUserDetailUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly getUserLinkedProfilesUseCase: GetUserLinkedProfilesUseCase,
  ) {}

  async execute(userId: string): Promise<AdminUserDetailDto> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const profiles = await this.getUserLinkedProfilesUseCase.execute(userId);
    const dto = new AdminUserDetailDto();
    dto.user = mapUserToPublicDto(user);
    dto.profiles = profiles;
    return dto;
  }
}
