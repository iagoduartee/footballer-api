import { RepositoryOptions } from '../../../common/database/repository-options';
import { PostMatchExperience } from '../entities/post-match-experience.entity';

export abstract class PostMatchExperienceRepository {
  abstract createMany(
    experiences: PostMatchExperience[],
    options?: RepositoryOptions,
  ): Promise<PostMatchExperience[]>;
  abstract findByMatchId(
    matchId: string,
    options?: RepositoryOptions,
  ): Promise<PostMatchExperience[]>;
  abstract findLatestUnseenByPlayerId(
    playerId: string,
  ): Promise<PostMatchExperience | null>;
  abstract findLatestByPlayerId(
    playerId: string,
  ): Promise<PostMatchExperience | null>;
  abstract findById(id: string): Promise<PostMatchExperience | null>;
  abstract markSeen(id: string, seenAt: Date): Promise<void>;
}
