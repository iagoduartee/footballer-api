import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { CoachModule } from './modules/coach/coach.module';
import { PlayerModule } from './modules/player/player.module';
import { UserModule } from './modules/user/user.module';
import { TeamModule } from './modules/team/team.module';
import { TeamInvitationModule } from './modules/team-invitation/team-invitation.module';
import { TeamMembershipModule } from './modules/team-membership/team-membership.module';
import { CompetitionOrganizerModule } from './modules/competition-organizer/competition-organizer.module';
import { TournamentModule } from './modules/tournament/tournament.module';
import { MatchModule } from './modules/match/match.module';
import { TeamRegistrationModule } from './modules/team-registration/team-registration.module';
import { MatchEvaluationModule } from './modules/match-evaluation/match-evaluation.module';
import { MatchEventModule } from './modules/match-event/match-event.module';
import { MatchPlayerStatsModule } from './modules/match-player-stats/match-player-stats.module';
import { PlayerEvaluationModule } from './modules/player-evaluation/player-evaluation.module';
import { PlayerAchievementModule } from './modules/player-achievement/player-achievement.module';
import { PlayerStatsModule } from './modules/player-stats/player-stats.module';
import { SearchModule } from './modules/search/search.module';
import { FeedModule } from './modules/feed/feed.module';
import { PostMatchModule } from './modules/post-match/post-match.module';
import { MediaCardsModule } from './modules/media-cards/media-cards.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres' as const,
        url: configService.get<string>('DATABASE_URL'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: false,
        extra: {
          family: 4,
        },
      }),
    }),
    AuthModule,
    UserModule,
    PlayerModule,
    CoachModule,
    TeamModule,
    TeamInvitationModule,
    TeamMembershipModule,
    CompetitionOrganizerModule,
    TournamentModule,
    MatchModule,
    TeamRegistrationModule,
    MatchEvaluationModule,
    MatchEventModule,
    MatchPlayerStatsModule,
    PlayerEvaluationModule,
    PlayerAchievementModule,
    PlayerStatsModule,
    SearchModule,
    FeedModule,
    PostMatchModule,
    MediaCardsModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
