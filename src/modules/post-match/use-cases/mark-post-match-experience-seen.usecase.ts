import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PlayerProfileRepository } from '../../player/repositories/player-profile.repository';
import { PostMatchExperienceRepository } from '../repositories/post-match-experience.repository';

@Injectable()
export class MarkPostMatchExperienceSeenUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly postMatchExperienceRepository: PostMatchExperienceRepository,
  ) {}

  async executeByUserId(userId: string, experienceId: string): Promise<void> {
    const player = await this.playerProfileRepository.findByUserId(userId);
    if (!player) {
      throw new NotFoundException('Player profile not found');
    }
    const experience =
      await this.postMatchExperienceRepository.findById(experienceId);
    if (!experience) {
      throw new NotFoundException('Post-match experience not found');
    }
    if (experience.player.id !== player.id) {
      throw new ForbiddenException(
        'You can only mark your own post-match experiences as seen',
      );
    }
    if (experience.seenAt != null) {
      return;
    }
    await this.postMatchExperienceRepository.markSeen(experienceId, new Date());
  }
}
