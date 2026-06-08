import { Injectable } from '@nestjs/common';
import { PostMatchExperienceDto } from './dto/post-match-experience.dto';
import { GetLatestUnseenPostMatchExperienceUseCase } from './use-cases/get-latest-unseen-post-match-experience.usecase';
import { MarkPostMatchExperienceSeenUseCase } from './use-cases/mark-post-match-experience-seen.usecase';

@Injectable()
export class PostMatchService {
  constructor(
    private readonly getLatestUnseenPostMatchExperienceUseCase: GetLatestUnseenPostMatchExperienceUseCase,
    private readonly markPostMatchExperienceSeenUseCase: MarkPostMatchExperienceSeenUseCase,
  ) {}

  async getPendingByUserId(
    userId: string,
  ): Promise<PostMatchExperienceDto | null> {
    return this.getLatestUnseenPostMatchExperienceUseCase.executeByUserId(
      userId,
    );
  }

  async markSeenByUserId(userId: string, experienceId: string): Promise<void> {
    return this.markPostMatchExperienceSeenUseCase.executeByUserId(
      userId,
      experienceId,
    );
  }
}
