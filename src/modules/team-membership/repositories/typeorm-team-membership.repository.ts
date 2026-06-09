import { Injectable } from '@nestjs/common';
import { DataSource, IsNull, Repository } from 'typeorm';
import { RepositoryOptions } from '../../../common/database/repository-options';
import { getTypeOrmRepository } from '../../../common/database/typeorm-repository.util';
import { TeamMembership } from '../entities/team-membership.entity';
import { TeamMembershipRepository } from './team-membership.repository';

@Injectable()
export class TypeOrmTeamMembershipRepository
  implements TeamMembershipRepository
{
  private readonly repository: Repository<TeamMembership>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(TeamMembership);
  }

  async create(membership: TeamMembership): Promise<TeamMembership> {
    return this.repository.save(membership);
  }

  async save(membership: TeamMembership): Promise<TeamMembership> {
    return this.repository.save(membership);
  }

  async findByPlayerId(playerId: string): Promise<TeamMembership | null> {
    return this.repository.findOne({
      where: { player: { id: playerId } },
      relations: ['team', 'player'],
    });
  }

  async findActiveByPlayerId(playerId: string): Promise<TeamMembership | null> {
    return this.repository.findOne({
      where: { player: { id: playerId }, leftAt: IsNull() },
      relations: [
        'team',
        'team.owner',
        'team.coach',
        'team.coach.user',
        'player',
        'player.user',
      ],
    });
  }

  async findActiveByPlayerIdAndCoachId(
    playerId: string,
    coachId: string,
  ): Promise<TeamMembership | null> {
    return this.repository.findOne({
      where: {
        player: { id: playerId },
        leftAt: IsNull(),
        team: { coach: { id: coachId } },
      },
      relations: ['team', 'player'],
    });
  }

  async findAllByTeamId(
    teamId: string,
    options?: RepositoryOptions,
  ): Promise<TeamMembership[]> {
    return getTypeOrmRepository(this.dataSource, TeamMembership, options).find({
      where: { team: { id: teamId }, leftAt: IsNull() },
      relations: ['team', 'player', 'player.user'],
      order: { joinedAt: 'DESC' },
    });
  }
}
