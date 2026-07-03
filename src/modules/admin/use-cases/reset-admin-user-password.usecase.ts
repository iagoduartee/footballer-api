import { Injectable, NotFoundException } from '@nestjs/common';
import { PasswordHasherService } from '../../../common/auth/password-hasher.service';
import { PublicUserDto } from '../../user/dto/public-user.dto';
import { mapUserToPublicDto } from '../../user/mappers/map-user-to-public.mapper';
import { UserRepository } from '../../user/repositories/user.repository';
import { ResetAdminUserPasswordDto } from '../dto/reset-admin-user-password.dto';

@Injectable()
export class ResetAdminUserPasswordUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasherService: PasswordHasherService,
  ) {}

  async execute(
    targetUserId: string,
    input: ResetAdminUserPasswordDto,
  ): Promise<PublicUserDto> {
    const user = await this.userRepository.findById(targetUserId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.password = await this.passwordHasherService.hash(input.password);
    const saved = await this.userRepository.save(user);
    return mapUserToPublicDto(saved);
  }
}
