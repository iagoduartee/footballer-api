import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CompetitionOrganizerModule } from '../competition-organizer/competition-organizer.module';
import { MatchEvaluationModule } from '../match-evaluation/match-evaluation.module';
import { MatchEventModule } from '../match-event/match-event.module';
import { MatchPlayerStatsModule } from '../match-player-stats/match-player-stats.module';
import { PlayerAchievementModule } from '../player-achievement/player-achievement.module';
import { PlayerModule } from '../player/player.module';
import { TeamMembershipModule } from '../team-membership/team-membership.module';
import { TeamRegistrationModule } from '../team-registration/team-registration.module';
import { TeamModule } from '../team/team.module';
import { TournamentModule } from '../tournament/tournament.module';
import { MatchController } from './match.controller';
import { MatchService } from './match.service';
import { MatchRepository } from './repositories/match.repository';
import { TypeOrmMatchRepository } from './repositories/typeorm-match.repository';
import { CancelMatchAsOrganizerUseCase } from './use-cases/cancel-match-as-organizer.usecase';
import { CreateTournamentMatchAsOrganizerUseCase } from './use-cases/create-tournament-match-as-organizer.usecase';
import { FinalizeMatchAsOrganizerUseCase } from './use-cases/finalize-match-as-organizer.usecase';
import { FindMatchByIdUseCase } from './use-cases/find-match-by-id.usecase';
import { GetMatchFinalizationContextAsOrganizerUseCase } from './use-cases/get-match-finalization-context-as-organizer.usecase';
import { GetMatchPageDetailUseCase } from './use-cases/get-match-page-detail.usecase';
import { GetTeamMatchesUseCase } from './use-cases/get-team-matches.usecase';
import { UpdateMatchScheduleAsOrganizerUseCase } from './use-cases/update-match-schedule-as-organizer.usecase';

@Module({
  imports: [
    AuthModule,
    forwardRef(() => TournamentModule),
    TeamModule,
    forwardRef(() => CompetitionOrganizerModule),
    forwardRef(() => TeamRegistrationModule),
    TeamMembershipModule,
    PlayerModule,
    forwardRef(() => MatchEvaluationModule),
    forwardRef(() => MatchPlayerStatsModule),
    forwardRef(() => MatchEventModule),
    PlayerAchievementModule,
  ],
  controllers: [MatchController],
  providers: [
    MatchService,
    FindMatchByIdUseCase,
    CreateTournamentMatchAsOrganizerUseCase,
    GetMatchFinalizationContextAsOrganizerUseCase,
    GetMatchPageDetailUseCase,
    GetTeamMatchesUseCase,
    FinalizeMatchAsOrganizerUseCase,
    CancelMatchAsOrganizerUseCase,
    UpdateMatchScheduleAsOrganizerUseCase,
    {
      provide: MatchRepository,
      useClass: TypeOrmMatchRepository,
    },
  ],
  exports: [MatchService, MatchRepository],
})
export class MatchModule {}
