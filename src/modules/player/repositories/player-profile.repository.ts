import { PlayerProfile } from '../entities/player-profile.entity';

export abstract class PlayerProfileRepository {
  abstract create(profile: PlayerProfile): Promise<PlayerProfile>;
  abstract findById(id: string): Promise<PlayerProfile | null>;
  abstract findByUserId(userId: string): Promise<PlayerProfile | null>;
  abstract searchByUserNameContains(
    fragment: string,
    limit: number,
  ): Promise<PlayerProfile[]>;
}
