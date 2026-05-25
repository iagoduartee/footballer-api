import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CoachModule } from './modules/coach/coach.module';
import { PlayerModule } from './modules/player/player.module';
import { UserModule } from './modules/user/user.module';
import { TeamModule } from './modules/team/team.module';
import { TeamInvitationModule } from './modules/team-invitation/team-invitation.module';
import { TeamMembershipModule } from './modules/team-membership/team-membership.module';
import { CompetitionOrganizerModule } from './modules/competition-organizer/competition-organizer.module';
import { TournamentModule } from './modules/tournament/tournament.module';
import { MatchModule } from './modules/match/match.module';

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
      }),
    }),
    UserModule,
    PlayerModule,
    CoachModule,
    TeamModule,
    TeamInvitationModule,
    TeamMembershipModule,
    CompetitionOrganizerModule,
    TournamentModule,
    MatchModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
