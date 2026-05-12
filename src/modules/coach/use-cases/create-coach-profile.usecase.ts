import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRepository } from '../../user/repositories/user.repository';
import { CreateCoachProfileDto } from '../dto/create-coach-profile.dto';
import { CoachProfileDetailDto } from '../dto/coach-profile-detail.dto';
import { CoachProfile } from '../entities/coach-profile.entity';
import { mapCoachProfileToDetailDto } from '../mappers/map-coach-profile-detail.mapper';
import { CoachProfileRepository } from '../repositories/coach-profile.repository';

@Injectable()
export class CreateCoachProfileUseCase {
  constructor(
    private readonly coachProfileRepository: CoachProfileRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async execute(
    input: CreateCoachProfileDto,
  ): Promise<CoachProfileDetailDto> {
    const existingProfile = await this.coachProfileRepository.findByUserId(
      input.userId,
    );

    if (existingProfile) {
      throw new BadRequestException('User already has a coach profile');
    }

    const user = await this.userRepository.findById(input.userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const profile = new CoachProfile();
    profile.user = user;
    profile.licenseLevel = input.licenseLevel ?? null;
    profile.isAvailableForOffers = input.isAvailableForOffers ?? true;

    const saved = await this.coachProfileRepository.create(profile);

    return mapCoachProfileToDetailDto(saved);
  }
}
