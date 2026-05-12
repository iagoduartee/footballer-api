import { Injectable, NotFoundException } from '@nestjs/common';
import { CoachProfileDetailDto } from '../dto/coach-profile-detail.dto';
import { mapCoachProfileToDetailDto } from '../mappers/map-coach-profile-detail.mapper';
import { CoachProfileRepository } from '../repositories/coach-profile.repository';

@Injectable()
export class FindCoachProfileByUserIdUseCase {
  constructor(
    private readonly coachProfileRepository: CoachProfileRepository,
  ) {}

  async execute(userId: string): Promise<CoachProfileDetailDto> {
    const profile = await this.coachProfileRepository.findByUserId(userId);

    if (!profile) {
      throw new NotFoundException('Coach profile not found');
    }

    return mapCoachProfileToDetailDto(profile);
  }
}
