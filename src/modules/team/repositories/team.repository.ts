import { Team } from '../entities/team.entity';
import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';

export type TeamGlobalSearchRow = {
  id: string;
  name: string;
  city: string | null;
  state: BrazilianState | null;
};

export abstract class TeamRepository {
  abstract create(team: Team): Promise<Team>;
  abstract save(team: Team): Promise<Team>;
  abstract findAll(): Promise<Team[]>;
  abstract findById(id: string): Promise<Team | null>;
  abstract findByCoachId(coachId: string): Promise<Team | null>;
  abstract searchByNameForGlobal(
    fragment: string,
    limit: number,
  ): Promise<TeamGlobalSearchRow[]>;
  abstract listForGlobal(limit: number): Promise<TeamGlobalSearchRow[]>;
}
