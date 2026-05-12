import { Module } from '@nestjs/common';
import { TeamMembershipController } from './team-membership.controller';
import { TeamMembershipRepository } from './repositories/team-membership.repository';
import { TypeOrmTeamMembershipRepository } from './repositories/typeorm-team-membership.repository';
import { TeamMembershipService } from './team-membership.service';
import { FindAllTeamMembershipsByTeamIdUseCase } from './use-cases/find-all-team-memberships-by-team-id.usecase';
import { FindTeamMembershipByPlayerIdUseCase } from './use-cases/find-team-membership-by-player-id.usecase';
import { LeaveTeamMembershipUseCase } from './use-cases/leave-team-membership.usecase';

@Module({
  providers: [
    TeamMembershipService,
    FindAllTeamMembershipsByTeamIdUseCase,
    FindTeamMembershipByPlayerIdUseCase,
    LeaveTeamMembershipUseCase,
    {
      provide: TeamMembershipRepository,
      useClass: TypeOrmTeamMembershipRepository,
    },
  ],
  controllers: [TeamMembershipController],
  exports: [TeamMembershipRepository],
})
export class TeamMembershipModule {}
