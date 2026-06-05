import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { RegistrationStatus } from '../enums/registration-status.enum';
import { TeamRegistration } from '../entities/team-registration.entity';
import { TeamRegistrationRepository } from './team-registration.repository';

const DETAIL_RELATIONS = [
  'tournament',
  'tournament.organizer',
  'team',
  'team.coach',
  'team.coach.user',
] as const;

const TOURNAMENT_LIST_RELATIONS = [
  'tournament',
  'team',
  'team.coach',
  'team.coach.user',
] as const;

const TEAM_LIST_RELATIONS = ['tournament', 'tournament.organizer'] as const;

@Injectable()
export class TypeOrmTeamRegistrationRepository
  implements TeamRegistrationRepository
{
  private readonly repository: Repository<TeamRegistration>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(TeamRegistration);
  }

  async create(registration: TeamRegistration): Promise<TeamRegistration> {
    return this.repository.save(registration);
  }

  async findById(id: string): Promise<TeamRegistration | null> {
    return this.repository.findOne({
      where: { id },
      relations: [...DETAIL_RELATIONS],
    });
  }

  async save(registration: TeamRegistration): Promise<TeamRegistration> {
    return this.repository.save(registration);
  }

  async findByTournamentId(
    tournamentId: string,
    status?: RegistrationStatus,
  ): Promise<TeamRegistration[]> {
    return this.repository.find({
      where:
        status !== undefined
          ? { tournament: { id: tournamentId }, status }
          : { tournament: { id: tournamentId } },
      relations: [...TOURNAMENT_LIST_RELATIONS],
      order: { team: { name: 'ASC' } },
    });
  }

  async findByTeamId(
    teamId: string,
    status?: RegistrationStatus,
  ): Promise<TeamRegistration[]> {
    return this.repository.find({
      where:
        status !== undefined
          ? { team: { id: teamId }, status }
          : { team: { id: teamId } },
      relations: [...TEAM_LIST_RELATIONS],
      order: { tournament: { startDate: 'DESC' } },
    });
  }

  async findByTeamIdAndTournamentId(
    teamId: string,
    tournamentId: string,
  ): Promise<TeamRegistration | null> {
    return this.repository.findOne({
      where: { team: { id: teamId }, tournament: { id: tournamentId } },
      relations: ['tournament', 'team'],
    });
  }

  async countByTournamentIdsAndStatus(
    tournamentIds: string[],
    status: RegistrationStatus,
  ): Promise<Map<string, number>> {
    if (tournamentIds.length === 0) {
      return new Map();
    }
    const rows = await this.repository
      .createQueryBuilder('registration')
      .select('registration.tournament_id', 'tournamentId')
      .addSelect('COUNT(*)', 'count')
      .where('registration.tournament_id IN (:...tournamentIds)', {
        tournamentIds,
      })
      .andWhere('registration.status = :status', { status })
      .groupBy('registration.tournament_id')
      .getRawMany<{ tournamentId: string; count: string }>();
    const counts = new Map<string, number>();
    for (const tournamentId of tournamentIds) {
      counts.set(tournamentId, 0);
    }
    for (const row of rows) {
      counts.set(row.tournamentId, Number(row.count));
    }
    return counts;
  }
}
