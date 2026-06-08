import { PostMatchExperience } from '../entities/post-match-experience.entity';

export abstract class PostMatchExperienceRepository {
  abstract createMany(
    experiences: PostMatchExperience[],
  ): Promise<PostMatchExperience[]>;
  abstract findByMatchId(matchId: string): Promise<PostMatchExperience[]>;
  abstract findLatestUnseenByPlayerId(
    playerId: string,
  ): Promise<PostMatchExperience | null>;
  abstract findById(id: string): Promise<PostMatchExperience | null>;
  abstract markSeen(id: string, seenAt: Date): Promise<void>;
}
