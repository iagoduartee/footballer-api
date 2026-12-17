import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { TeamMembership } from '../../team-membership/entities/team-membership.entity';
import { TeamInvitationStatus } from '../enums/team-invitation-status.enum';
import { TeamInvitation } from '../entities/team-invitation.entity';
import { TeamInvitationRepository } from './team-invitation.repository';

@Injectable()
export class TypeOrmTeamInvitationRepository
  implements TeamInvitationRepository
{
  private readonly repository: Repository<TeamInvitation>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(TeamInvitation);
  }

  async create(invitation: TeamInvitation): Promise<TeamInvitation> {
    return this.repository.save(invitation);
  }

  async findById(id: string): Promise<TeamInvitation | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['team', 'team.coach', 'team.coach.user', 'player'],
    });
  }

  async saveWithNewMembership(
    invitation: TeamInvitation,
    membership: TeamMembership,
    previousMembershipToClose: TeamMembership | null = null,
  ): Promise<TeamInvitation> {
    return this.dataSource.transaction(async (manager) => {
      const invitationRepo = manager.getRepository(TeamInvitation);
      const membershipRepo = manager.getRepository(TeamMembership);
      if (previousMembershipToClose) {
        await membershipRepo.save(previousMembershipToClose);
      }
      const savedInvitation = await invitationRepo.save(invitation);
      await membershipRepo.save(membership);
      return savedInvitation;
    });
  }

  async save(invitation: TeamInvitation): Promise<TeamInvitation> {
    return this.repository.save(invitation);
  }

  async findByPlayerAndStatus(
    playerId: string,
    status?: TeamInvitationStatus,
  ): Promise<TeamInvitation[]> {
    return this.repository.find({
      where:
        status !== undefined
          ? { player: { id: playerId }, status }
          : { player: { id: playerId } },
      relations: [
        'team',
        'team.coach',
        'team.coach.user',
        'player',
        'player.user',
      ],
      order: { createdAt: 'DESC' },
    });
  }

  async findByTeamAndPlayer(
    teamId: string,
    playerId: string,
  ): Promise<TeamInvitation | null> {
    return this.repository.findOne({
      where: { team: { id: teamId }, player: { id: playerId } },
      relations: ['team', 'player'],
    });
  }

  async findByTeamIdAndStatus(
    teamId: string,
    status?: TeamInvitationStatus,
  ): Promise<TeamInvitation[]> {
    return this.repository.find({
      where:
        status !== undefined
          ? { team: { id: teamId }, status }
          : { team: { id: teamId } },
      relations: [
        'team',
        'team.coach',
        'team.coach.user',
        'player',
        'player.user',
      ],
      order: { createdAt: 'DESC' },
    });
  }
}
