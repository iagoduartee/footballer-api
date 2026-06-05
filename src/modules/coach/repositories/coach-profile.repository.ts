import { CoachProfile } from '../entities/coach-profile.entity';

export type CoachGlobalSearchRow = {
  id: string;
  name: string;
  currentTeamName: string | null;
};

export abstract class CoachProfileRepository {
  abstract create(profile: CoachProfile): Promise<CoachProfile>;
  abstract findById(id: string): Promise<CoachProfile | null>;
  abstract findByUserId(userId: string): Promise<CoachProfile | null>;
  abstract searchByNameForGlobal(
    fragment: string,
    limit: number,
  ): Promise<CoachGlobalSearchRow[]>;
  abstract listForGlobal(limit: number): Promise<CoachGlobalSearchRow[]>;
}
