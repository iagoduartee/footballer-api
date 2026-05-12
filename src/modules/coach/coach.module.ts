import { forwardRef, Module } from '@nestjs/common';
import { TeamInvitationModule } from '../team-invitation/team-invitation.module';
import { TeamModule } from '../team/team.module';
import { UserModule } from '../user/user.module';
import { CoachService } from './coach.service';
import { CoachController } from './coach.controller';
import { CoachProfileRepository } from './repositories/coach-profile.repository';
import { TypeOrmCoachProfileRepository } from './repositories/typeorm-coach-profile.repository';
import { CreateCoachProfileUseCase } from './use-cases/create-coach-profile.usecase';
import { CreateTeamInvitationAsCoachUseCase } from './use-cases/create-team-invitation-as-coach.usecase';
import { FindCoachProfileByUserIdUseCase } from './use-cases/find-coach-profile-by-user-id.usecase';
import { GetCoachHomeUseCase } from './use-cases/get-coach-home.usecase';
import { GetTeamInvitationsAsCoachUseCase } from './use-cases/get-team-invitations-as-coach.usecase';

@Module({
  imports: [
    UserModule,
    forwardRef(() => TeamModule),
    forwardRef(() => TeamInvitationModule),
  ],
  providers: [
    CoachService,
    CreateCoachProfileUseCase,
    CreateTeamInvitationAsCoachUseCase,
    FindCoachProfileByUserIdUseCase,
    GetCoachHomeUseCase,
    GetTeamInvitationsAsCoachUseCase,
    {
      provide: CoachProfileRepository,
      useClass: TypeOrmCoachProfileRepository,
    },
  ],
  controllers: [CoachController],
  exports: [CoachProfileRepository],
})
export class CoachModule {}
