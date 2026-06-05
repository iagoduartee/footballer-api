import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserDefaultRole } from '../../user/enums/user-default-role.enum';
import { UserRepository } from '../../user/repositories/user.repository';
import { CreatePlayerProfileDto } from '../dto/create-player-profile.dto';
import { PlayerProfileDetailDto } from '../dto/player-profile-detail.dto';
import { PlayerProfile } from '../entities/player-profile.entity';
import { mapPlayerProfileToDetailDto } from '../mappers/map-player-profile-detail.mapper';
import { PlayerProfileRepository } from '../repositories/player-profile.repository';

@Injectable()
export class CreatePlayerProfileUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async execute(
    userId: string,
    input: CreatePlayerProfileDto,
  ): Promise<PlayerProfileDetailDto> {
    const existingProfile =
      await this.playerProfileRepository.findByUserId(userId);

    if (existingProfile) {
      throw new BadRequestException('User already has a player profile');
    }

    let user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user =
      (await this.userRepository.setDefaultRoleIfMissing(
        user.id,
        UserDefaultRole.PLAYER,
      )) ?? user;

    const profile = new PlayerProfile();
    profile.user = user;
    profile.position = input.position ?? null;
    profile.foot = input.foot ?? null;
    profile.height = input.height ?? null;
    profile.isAvailableForOffers = input.isAvailableForOffers ?? true;

    const saved = await this.playerProfileRepository.create(profile);

    return mapPlayerProfileToDetailDto(saved);
  }
}
