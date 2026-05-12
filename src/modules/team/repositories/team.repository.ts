import { Team } from '../entities/team.entity';

export abstract class TeamRepository {
  abstract create(team: Team): Promise<Team>;
  abstract findAll(): Promise<Team[]>;
  abstract findById(id: string): Promise<Team | null>;
  abstract findByCoachId(coachId: string): Promise<Team | null>;
}
