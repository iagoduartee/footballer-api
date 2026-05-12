import { CoachProfile } from '../entities/coach-profile.entity';

export abstract class CoachProfileRepository {
  abstract create(profile: CoachProfile): Promise<CoachProfile>;
  abstract findById(id: string): Promise<CoachProfile | null>;
  abstract findByUserId(userId: string): Promise<CoachProfile | null>;
}
